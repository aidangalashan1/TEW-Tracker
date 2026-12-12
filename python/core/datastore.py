import os
import threading
from datetime import datetime
from typing import Callable
import pyodbc

from core.access import build_access_connection_string

_store = None
_lock = threading.Lock()

# Callbacks invoked (each on its own background thread) after every successful
# store load/reload — let independent areas (worker lists, schedule, ...) each
# pre-build/pre-load whatever expensive per-request work they own, so a page
# that asks for it right after a connect or an autosave reload is already
# warm. Hooks rather than direct imports keep this module free of any
# dependency on services/. A list (not a single slot) because more than one
# area wants to warm itself independently — each stays ignorant of the others.
_warm_hooks: list["Callable[[], None]"] = []


def register_warm_hook(fn: "Callable[[], None]") -> None:
    _warm_hooks.append(fn)


def _trigger_warm() -> None:
    for hook in list(_warm_hooks):
        def _run(hook=hook):
            try:
                hook()
            except Exception as e:
                print(f"[DataStore] Warm-cache hook failed: {e}")

        threading.Thread(target=_run, daemon=True, name="datastore-warmcache").start()


# Watcher lifecycle lives at module level (one thread per process) so that
# reloads build a brand-new DataStore and atomically swap the `_store`
# reference, instead of mutating the live store in place while requests read it.
_watcher_thread = None
_watcher_stop = threading.Event()
_watched_path: str | None = None
_last_mtime: float | None = None
_version = 0
POLL_INTERVAL = 5


class DataStore:
    """In-memory snapshot of the TEW save, loaded lazily by table group.

    Each group is a raw table plus any lookup indices derived from it. Groups
    load on first access via __getattr__, so a request only pays for the tables
    it touches (a light endpoint no longer drags in the big match-log/morale
    tables). Each group opens its own short-lived connection and closes it
    immediately after that group's query completes (a per-group lock ensures a
    given group only loads once even under concurrent access — see
    preload_groups() for loading several groups concurrently on purpose)
    — TEW itself needs to write to this same file, and holding a connection
    open for a store's whole lifetime (as this used to do) is a well-known
    cause of save failures for whichever process actually needs to write.
    """

    # group -> (attributes it populates, loader method name)
    _GROUPS: dict[str, tuple[list[str], str]] = {
        "workers": (["workers"], "_load_workers"),
        "contracts": (["contracts", "contracts_by_fed", "contracts_by_worker"], "_load_contracts"),
        "skills": (["skills"], "_load_skills"),
        "physical": (["physical"], "_load_physical"),
        "overness": (["overness"], "_load_overness"),
        "feds": (["feds"], "_load_feds"),
        "fed_over": (["fed_over"], "_load_fed_over"),
        "teams": (["teams"], "_load_teams"),
        "stables": (["stables"], "_load_stables"),
        "storylines": (
            ["storylines", "fed_storylines", "storyline_involved",
             "storyline_involved_by_sl", "storyline_workers", "storyline_major"],
            "_load_storylines",
        ),
        "match_log": (
            ["match_log", "match_log_by_uid", "match_log_competitors",
             "match_log_competitors_by_ml", "match_log_competitors_by_worker"],
            "_load_match_log",
        ),
        "past_cards": (["past_cards"], "_load_past_cards"),
        "morale": (["morale"], "_load_morale"),
        "belts": (["belts", "champ_set"], "_load_belts"),
        "belt_history": (["belt_history"], "_load_belt_history"),
        "belt_pre_history": (["belt_pre_history"], "_load_belt_pre_history"),
        "attributes": (["attributes"], "_load_attributes"),
        "worker_bio": (["worker_bio"], "_load_worker_bio"),
        "worker_business": (["worker_business"], "_load_worker_business"),
        "belt_prestige": (["belt_prestige"], "_load_belt_prestige"),
        "chemistry": (["chemistry", "chemistry_by_pair"], "_load_chemistry"),
        "relations": (["relations", "relations_by_pair"], "_load_relations"),
        "storyline_past": (["storyline_past", "past_storyline_end_by_pair"], "_load_storyline_past"),
        "cards": (["cards"], "_load_cards"),
        "tv_shows": (["tv_shows"], "_load_tv_shows"),
        "broadcaster_slots": (["broadcaster_slots"], "_load_broadcaster_slots"),
        "finance": (["finance"], "_load_finance"),
        "finance_history": (["finance_history"], "_load_finance_history"),
        "injury_history": (["injury_history"], "_load_injury_history"),
        "moveset": (["moveset_arsenal", "wrestling_moves"], "_load_moveset"),
        "away": (["away_set"], "_load_away"),
        "injured": (["injured_set"], "_load_injured"),
        "goals": (["goal_set"], "_load_goals"),
        "game_info": (["game_info", "player_info", "game_date_val"], "_load_game_info"),
        "match_types": (["match_types"], "_load_match_types"),
        "pacts": (["pacts", "fed_parent"], "_load_pacts"),
    }

    def __init__(self, mdb_path: str, version: int = 1):
        self.mdb_path = mdb_path
        self.version = version
        self._loaded: set[str] = set()
        # One lock per group (not a single store-wide lock) — a group still
        # only ever loads once even under concurrent access, but independent
        # groups can now load concurrently on separate threads/connections
        # instead of queueing behind each other. See preload_groups().
        self._group_locks: dict[str, threading.Lock] = {g: threading.Lock() for g in DataStore._GROUPS}

    # ── lazy dispatch ──
    def __getattr__(self, name: str):
        # Python only calls this for attributes missing from __dict__ — i.e. a
        # data attribute whose group hasn't been loaded yet.
        group = DataStore._ATTR_GROUP.get(name)
        if group is None:
            raise AttributeError(name)
        self._ensure(group)
        try:
            return self.__dict__[name]
        except KeyError:
            raise AttributeError(name)

    def preload_groups(self, *groups: str) -> None:
        """Load several groups concurrently instead of one at a time. Each
        group still opens and closes its own short-lived connection exactly
        as _ensure() always has — nothing holds the file open any longer than
        before, the loads just overlap in time. Access/Jet handles concurrent
        short-lived read connections fine (the file watcher already relies on
        this running alongside request-driven reads), and pyodbc's connect/
        query calls release the GIL, so this cuts wall-clock time for N groups
        to roughly the slowest single group instead of the sum of all of them.
        Safe to call with a superset of what's actually needed — groups
        already loaded (by an earlier call, on this same store instance) are
        skipped."""
        needed = [g for g in groups if g not in self._loaded]
        if not needed:
            return
        threads = [threading.Thread(target=self._ensure, args=(g,), name=f"datastore-preload-{g}") for g in needed]
        for t in threads:
            t.start()
        for t in threads:
            t.join()

    def _ensure(self, group: str) -> None:
        if group in self._loaded:
            return
        with self._group_locks[group]:
            if group in self._loaded:
                return

            # Load into a private staging store. Loaders populate several
            # related attributes (for example contracts plus its lookup
            # indices); writing them directly onto the live store lets other
            # threads observe partially-built groups before the lock is
            # released, because already-created attributes bypass __getattr__.
            staging = DataStore(self.mdb_path, version=self.version)
            conn = self._temp_conn()
            try:
                cur = conn.cursor()
                try:
                    loader = self._GROUPS[group][1]
                    getattr(staging, loader)(cur)
                finally:
                    cur.close()
            finally:
                conn.close()

            attrs = self._GROUPS[group][0]
            missing = [name for name in attrs if name not in staging.__dict__]
            if missing:
                raise RuntimeError(
                    f"DataStore loader {self._GROUPS[group][1]} did not populate: "
                    + ", ".join(missing)
                )

            # A single dict update publishes the fully-populated group only
            # after every query and derived index has completed successfully.
            self.__dict__.update({name: staging.__dict__[name] for name in attrs})
            self._loaded.add(group)

    def _fetch_all(self, cursor, sql: str, params: tuple = None) -> list[dict]:
        cursor.execute(sql, params or ())
        cols = [col[0] for col in cursor.description]
        return [dict(zip(cols, row)) for row in cursor.fetchall()]

    def _temp_conn(self):
        return pyodbc.connect(
            build_access_connection_string(self.mdb_path),
            autocommit=True,
        )

    # ── group loaders (each populates its group's attributes; query logic
    #    is unchanged from the previous monolithic load) ──
    def _load_workers(self, cur):
        self.workers = {r["UID"]: r for r in self._fetch_all(cur, "SELECT * FROM tblWorker")}

    def _load_worker_bio(self, cur):
        try:
            rows = self._fetch_all(cur, "SELECT * FROM tblWorkerBio")
            self.worker_bio = {}
            for r in rows:
                uid = r.get("UID")
                if uid is None:
                    continue
                text = r.get("Profile") or r.get("Bio") or r.get("Biography") or ""
                if text:
                    self.worker_bio[uid] = text
        except Exception:
            self.worker_bio = {}

    def _load_contracts(self, cur):
        self.contracts = []
        self.contracts_by_fed = {}
        self.contracts_by_worker = {}
        for r in self._fetch_all(cur, "SELECT * FROM tblContract"):
            self.contracts.append(r)
            self.contracts_by_fed.setdefault(r["FedUID"], []).append(r)
            self.contracts_by_worker.setdefault(r["WorkerUID"], []).append(r)

    def _load_pacts(self, cur):
        # tblPact defines inter-company relationships (parent/subsidiary,
        # sister feds, working agreements, wars, ...). fed_parent is the
        # subset that matters for worker rating: a Parent1/Parent2 flag
        # marks one side as the other's parent company (this is how a
        # developmental territory relates back to the company that owns
        # it) — used as a fallback when a contract row's own ParentFedUID
        # isn't populated.
        self.pacts = self._fetch_all(cur, "SELECT * FROM tblPact")
        self.fed_parent: dict[int, int] = {}
        for r in self.pacts:
            if r.get("Parent1") and r.get("Fed1") and r.get("Fed2"):
                self.fed_parent[r["Fed2"]] = r["Fed1"]
            if r.get("Parent2") and r.get("Fed1") and r.get("Fed2"):
                self.fed_parent[r["Fed1"]] = r["Fed2"]

    def _load_skills(self, cur):
        self.skills = {r["WorkerUID"]: r for r in self._fetch_all(cur, "SELECT * FROM tblWorkerSkill")}

    def _load_physical(self, cur):
        self.physical = {r["WorkerUID"]: r for r in self._fetch_all(cur, "SELECT * FROM tblWorkerPhysical")}

    def _load_overness(self, cur):
        self.overness = {r["WorkerUID"]: r for r in self._fetch_all(cur, "SELECT * FROM tblWorkerOver")}

    def _load_feds(self, cur):
        self.feds = {r["UID"]: r for r in self._fetch_all(cur, "SELECT * FROM tblFed")}

    def _load_fed_over(self, cur):
        self.fed_over = {r["FedUID"]: r for r in self._fetch_all(cur, "SELECT * FROM tblFedOver")}

    def _load_teams(self, cur):
        self.teams = self._fetch_all(cur, "SELECT * FROM tblTeam")

    def _load_stables(self, cur):
        self.stables = self._fetch_all(cur, "SELECT * FROM tblStable")

    def _load_storylines(self, cur):
        self.storylines = []
        self.fed_storylines = {}
        self.storyline_involved = []
        self.storyline_involved_by_sl = {}
        self.storyline_workers = {}
        self.storyline_major = {}
        for r in self._fetch_all(cur, "SELECT * FROM tblStoryline"):
            self.storylines.append(r)
            self.fed_storylines.setdefault(r["FedUID"], []).append(r)
        for r in self._fetch_all(cur, "SELECT * FROM tblStorylineInvolved"):
            self.storyline_involved.append(r)
            self.storyline_involved_by_sl.setdefault(r["StorylineUID"], []).append(r)
            self.storyline_workers.setdefault(r["WorkerUID"], []).append(r["StorylineUID"])
            if r.get("MajorRole"):
                self.storyline_major.setdefault(r["StorylineUID"], set()).add(r["WorkerUID"])

    def _load_match_log(self, cur):
        self.match_log = []
        self.match_log_by_uid = {}
        self.match_log_competitors = []
        self.match_log_competitors_by_ml = {}
        self.match_log_competitors_by_worker = {}
        for r in self._fetch_all(cur, "SELECT * FROM tblMatchLog"):
            self.match_log.append(r)
            self.match_log_by_uid[r["UID"]] = r
        for r in self._fetch_all(cur, "SELECT * FROM tblMatchLogCompetitor"):
            self.match_log_competitors.append(r)
            self.match_log_competitors_by_ml.setdefault(r["MatchLogUID"], []).append(r)
            self.match_log_competitors_by_worker.setdefault(r["Worker"], []).append(r)

    def _load_past_cards(self, cur):
        self.past_cards = {r["UID"]: r for r in self._fetch_all(cur, "SELECT * FROM tblPastCard")}

    def _load_morale(self, cur):
        self.morale = self._fetch_all(cur, "SELECT * FROM tblMorale")

    def _load_belts(self, cur):
        self.belts = {}
        self.champ_set = set()
        for r in self._fetch_all(cur, "SELECT * FROM tblBelt"):
            self.belts[r["UID"]] = r
            if r.get("Holder1") and r["Holder1"] > 0:
                self.champ_set.add(r["Holder1"])
            if r.get("Holder2") and r["Holder2"] > 0:
                self.champ_set.add(r["Holder2"])

    def _load_belt_history(self, cur):
        self.belt_history = self._fetch_all(cur, "SELECT * FROM tblBeltHistory")

    def _load_belt_pre_history(self, cur):
        self.belt_pre_history = self._fetch_all(cur, "SELECT * FROM tblBeltPreHistory")

    def _load_attributes(self, cur):
        self.attributes = self._fetch_all(cur, "SELECT * FROM tblAttribute")

    def _load_worker_business(self, cur):
        self.worker_business = {r["WorkerUID"]: r for r in self._fetch_all(cur, "SELECT * FROM tblWorkerBusiness")}

    def _load_belt_prestige(self, cur):
        try:
            rows = self._fetch_all(cur, "SELECT * FROM tblBeltPrestige")
            self.belt_prestige = {}
            for r in rows:
                key = r.get("BeltUID") or r.get("UID")
                if key is not None:
                    self.belt_prestige[key] = r
        except Exception:
            self.belt_prestige = {}

    def _load_chemistry(self, cur):
        self.chemistry = self._fetch_all(cur, "SELECT * FROM tblChemistry")
        self.chemistry_by_pair: dict[frozenset, dict] = {}
        for r in self.chemistry:
            p1, p2 = r.get("Person1"), r.get("Person2")
            if p1 and p2:
                self.chemistry_by_pair[frozenset((p1, p2))] = r

    def _load_relations(self, cur):
        # Backstage relationships (tblRelation): P_Rel/R_Rel/F_Rel are positive
        # bonds on a 0–8 scale (0 = none), plus Mentor/RomCheck flags. Indexed by
        # unordered worker pair for O(1) lookup by the storyline-ideas engine.
        self.relations = self._fetch_all(cur, "SELECT * FROM tblRelation")
        self.relations_by_pair = {}
        for r in self.relations:
            w1, w2 = r.get("Worker1"), r.get("Worker2")
            if w1 and w2:
                self.relations_by_pair[frozenset((w1, w2))] = r

    def _load_storyline_past(self, cur):
        # Concluded storylines (moved here from tblStoryline when they end) and,
        # per unordered worker pair, the most recent end-date they shared one —
        # used to de-weight rehashes and later reward nostalgic revivals.
        self.storyline_past = self._fetch_all(cur, "SELECT * FROM tblStorylinePast")
        end_by_sl = {r["UID"]: r.get("StoryEndDate") for r in self.storyline_past}
        members_by_sl: dict[int, list[int]] = {}
        for r in self._fetch_all(cur, "SELECT * FROM tblStorylinePastInvolved"):
            members_by_sl.setdefault(r["StorylineUID"], []).append(r["WorkerUID"])
        self.past_storyline_end_by_pair = {}
        for sl_uid, members in members_by_sl.items():
            end = end_by_sl.get(sl_uid)
            if end is None:
                continue
            for i in range(len(members)):
                for j in range(i + 1, len(members)):
                    key = frozenset((members[i], members[j]))
                    prev = self.past_storyline_end_by_pair.get(key)
                    if prev is None or end > prev:
                        self.past_storyline_end_by_pair[key] = end

    def _load_cards(self, cur):
        self.cards = {r["UID"]: r for r in self._fetch_all(cur, "SELECT * FROM tblCard")}

    def _load_tv_shows(self, cur):
        self.tv_shows = {r["UID"]: r for r in self._fetch_all(cur, "SELECT * FROM tblTV")}

    def _load_broadcaster_slots(self, cur):
        self.broadcaster_slots = self._fetch_all(cur, "SELECT * FROM tblBroadcasterSlot")

    def _load_finance(self, cur):
        self.finance = self._fetch_all(cur, "SELECT * FROM tblFinance")

    def _load_finance_history(self, cur):
        self.finance_history = self._fetch_all(cur, "SELECT * FROM tblFinanceHistory")

    def _load_injury_history(self, cur):
        self.injury_history = self._fetch_all(cur, "SELECT * FROM tblInjuryHistory")

    def _load_moveset(self, cur):
        self.moveset_arsenal = self._fetch_all(cur, "SELECT * FROM tblMoveSetArsenal")
        self.wrestling_moves = {r["UID"]: r for r in self._fetch_all(cur, "SELECT * FROM tblWrestlingMove")}

    def _load_away(self, cur):
        self.away_set = {r["Worker"] for r in self._fetch_all(cur, "SELECT * FROM tblAway")}

    def _load_injured(self, cur):
        self.injured_set = {r["Worker"] for r in self._fetch_all(cur, "SELECT * FROM tblOutInj")}

    def _load_goals(self, cur):
        self.goal_set = {
            r["Worker"]
            for r in self._fetch_all(cur, "SELECT * FROM tblGoal WHERE Worker IS NOT NULL AND Worker > 0")
        }

    def _load_game_info(self, cur):
        gi = self._fetch_all(cur, "SELECT * FROM tblGameInfo")
        self.game_info = gi[0] if gi else {}
        pi = self._fetch_all(cur, "SELECT * FROM tblPlayerInfo")
        self.player_info = pi[0] if pi else {}
        self.game_date_val = None
        raw_date = self.game_info.get("CurrentGameDate") if self.game_info else None
        if raw_date:
            if isinstance(raw_date, datetime):
                self.game_date_val = raw_date
            elif isinstance(raw_date, str):
                try:
                    self.game_date_val = datetime.strptime(raw_date.split()[0], "%Y-%m-%d")
                except Exception:
                    pass

    def _load_match_types(self, cur):
        self.match_types = {r["UID"]: r["Name"] for r in self._fetch_all(cur, "SELECT UID, Name FROM tblMatch")}


# attribute name -> owning group (built once from _GROUPS)
DataStore._ATTR_GROUP = {
    attr: group for group, (attrs, _loader) in DataStore._GROUPS.items() for attr in attrs
}


def get_store() -> DataStore | None:
    return _store


def _reload_snapshot(path: str) -> None:
    """Build a fresh DataStore and swap it in atomically.

    Construction is cheap (tables load lazily on first access), and reference
    assignment is atomic under the GIL, so in-flight requests keep reading the
    previous snapshot until this one is published. The new store then loads its
    groups on demand from the updated file.
    """
    global _store, _version, _last_mtime
    new_version = _version + 1
    new_store = DataStore(path, version=new_version)
    with _lock:
        # Guard against a disconnect (reset_store) that landed mid-load.
        if _watched_path != path:
            return
        _store = new_store
        _version = new_version
    _last_mtime = os.path.getmtime(path)
    _trigger_warm()


SETTLE_RETRIES = 3
SETTLE_DELAY = 1.0


def _settled_mtime(path: str, first_seen: float) -> float | None:
    """TEW's save can touch several tables in sequence, so mtime can tick
    partway through a write. Wait for it to stop moving before reloading —
    reconnecting mid-save would open a fresh connection at the exact moment
    TEW needs the file free, and risks reading a half-written snapshot."""
    last = first_seen
    for _ in range(SETTLE_RETRIES):
        if _watcher_stop.wait(SETTLE_DELAY):
            return None
        try:
            mtime = os.path.getmtime(path)
        except OSError:
            return None
        if mtime == last:
            return mtime
        last = mtime
    # The file is still changing after the retry window. Do not publish a
    # new datastore snapshot from a save that may still be in progress; the
    # watcher will observe the next poll and try again.
    return None


def _watch_loop() -> None:
    tick = 0
    while not _watcher_stop.wait(POLL_INTERVAL):
        path = _watched_path
        if not path:
            continue
        try:
            mtime = os.path.getmtime(path)
        except OSError:
            continue
        tick += 1
        if tick % 6 == 0:
            print(f"[DataStore] Watcher alive, mtime={mtime}")
        if mtime == _last_mtime:
            continue
        if not os.path.isfile(path):
            continue
        settled = _settled_mtime(path, mtime)
        if settled is None or _watched_path != path:
            continue
        print("[DataStore] File change detected, reloading...")
        try:
            _reload_snapshot(path)
            print("[DataStore] Reload complete")
        except Exception as e:
            print(f"[DataStore] Auto-reload failed: {e}")


def _ensure_watcher() -> None:
    global _watcher_thread
    if _watcher_thread is not None and _watcher_thread.is_alive():
        return
    _watcher_stop.clear()
    _watcher_thread = threading.Thread(target=_watch_loop, daemon=True, name="datastore-watcher")
    _watcher_thread.start()
    print(f"[DataStore] Watcher started, polling every {POLL_INTERVAL}s")


def init_store(mdb_path: str) -> DataStore:
    global _store, _version, _watched_path, _last_mtime
    with _lock:
        _version += 1
        _store = DataStore(mdb_path, version=_version)
        _watched_path = mdb_path
        try:
            _last_mtime = os.path.getmtime(mdb_path)
        except OSError:
            _last_mtime = None
    _ensure_watcher()
    _trigger_warm()
    return _store


def reset_store():
    global _store, _watched_path, _last_mtime, _watcher_thread
    _watcher_stop.set()  # signal the poll thread to stop
    if _watcher_thread is not None:
        # Wait for it to actually exit before returning — otherwise a
        # reconnect's _ensure_watcher() can see the old (still-alive) thread
        # and skip starting a new one, silently killing live-reload for the
        # new connection. wait() inside _watch_loop returns immediately once
        # the stop event is set, so this join is near-instant in practice.
        _watcher_thread.join(timeout=POLL_INTERVAL + 1)
        _watcher_thread = None
    with _lock:
        _store = None
        _watched_path = None
        _last_mtime = None
