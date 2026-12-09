import { useEffect, useState } from 'react'
import { useApp } from './context/AppContext'
import { Sidebar } from './components/Sidebar'
import { TopBar } from './components/TopBar'
import { PopoutTitleBar } from './components/PopoutTitleBar'
import { PageRouter } from './PageRouter'
import { ErrorBoundary } from './components/ErrorBoundary'
import trackerLogo from './assets/TrackerLogo.png'
import moveDownIcon from './assets/UI icons/movedown.png'
import { WORKER_LIST_PAGE_ID } from './pages/pageStorage'
import type { StorylinesSubTab, RosterTab } from './context/UIContext'

const STORYLINES_SUB_TABS: { id: StorylinesSubTab; label: string }[] = [
  { id: 'list', label: 'Storylines' },
  { id: 'beats', label: 'Beats Planner' },
]

const ROSTER_SUB_TABS: { id: RosterTab; label: string }[] = [
  { id: 'workers', label: 'Full Roster' },
  { id: 'developmental', label: 'Developmental' },
]


interface PageTabDropdownItem {
  id: string
  label: string
}

/** Shared mouse-driven dropdown used by the roster and booking page tabs. */
function PageTabDropdown({ label, active, items, selectedId, onSelect, onTabClick }: {
  label: string
  active: boolean
  items: PageTabDropdownItem[]
  selectedId: string
  onSelect: (id: string) => void
  onTabClick?: () => void
}) {
  const [open, setOpen] = useState(false)
  const selectedLabel = items.find(item => item.id === selectedId)?.label || label

  return (
    <div className={`page-tab page-tab-dropdown${active ? ' active' : ''}`}
      onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <span className="page-tab-dropdown__label" onClick={onTabClick}>{selectedLabel}</span>
      <img className="page-tab-dropdown__chevron" src={moveDownIcon} alt="" />
      {open && (
        <div className="page-tab-dropdown__menu">
          {items.map(item => (
            <div key={item.id}
              className={`page-tab-dropdown__item${item.id === selectedId ? ' is-selected' : ''}`}
              onClick={() => { onSelect(item.id); setOpen(false) }}>
              {item.label}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function AppLayout({ popout = false }: { popout?: boolean } = {}) {
  const { currentPage, db, appReady, syncWorkspace, rosterTab, setRosterTab, creativeTab, setCreativeTab, storylinesSubTab, setStorylinesSubTab } = useApp()
  const isWelcome = currentPage === 'welcome' || (!db.connected && !db.loading)
  const isRosterPage = currentPage === WORKER_LIST_PAGE_ID
  const isCreativePage = currentPage === 'booking'
  // Stay on the loading screen through the connect round trip AND the
  // post-connect readiness window (game info + fixed-page prefetch — see
  // DataContext's finishConnect), so the shell only appears once the pages
  // a user lands on first are already warm, not with its own inline spinner.
  const isLoading = (db.loading && !db.connected) || (db.connected && !appReady)

  useEffect(() => {
    if (!db.connected) return
    syncWorkspace()
  }, [db.connected, syncWorkspace])

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {popout && <PopoutTitleBar />}
        <div className="welcome-page" style={{ flex: 1 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, height: '100%' }}>
            <img src={trackerLogo} alt="TEW Tracker" style={{ width: 120, height: 120, objectFit: 'contain' }} />
            <div className="loading" style={{ padding: 0 }}>Loading</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-layout" style={popout ? { flexDirection: 'column' } : undefined}>
      {/* A popout window is a pinned view onto a single page, not a second
          full navigation shell — no Sidebar (its Quit button quits the
          whole app, which would be surprising from a secondary window) and
          no TopBar (fed switcher/breadcrumb/navigation belongs to the one
          main window; a popout is just a pinned page). Its own frameless
          titlebar replaces both — drag region + window controls + a plain
          label naming the pinned page. */}
      {popout && <PopoutTitleBar />}
      {!isWelcome && !popout && <ErrorBoundary label="Sidebar"><Sidebar /></ErrorBoundary>}
      <div className="main-area">
        {!isWelcome && !popout && <ErrorBoundary label="TopBar"><TopBar /></ErrorBoundary>}
        {isRosterPage && (
          <div className="page-tabs">
            <PageTabDropdown
              label="Full Roster"
              active={rosterTab === 'workers' || rosterTab === 'developmental'}
              items={ROSTER_SUB_TABS}
              selectedId={rosterTab === 'developmental' ? 'developmental' : 'workers'}
              onSelect={id => setRosterTab(id as RosterTab)}
              onTabClick={() => setRosterTab('workers')}
            />
            <span className={`page-tab${rosterTab === 'teams' ? ' active' : ''}`} onClick={() => setRosterTab('teams')}>Teams &amp; Stables</span>
            <span className={`page-tab${rosterTab === 'champions' ? ' active' : ''}`} onClick={() => setRosterTab('champions')}>Champions</span>
          </div>
        )}
        {isCreativePage && (
          <div className="page-tabs">
            <span className={`page-tab${creativeTab === 'schedule' ? ' active' : ''}`} onClick={() => setCreativeTab('schedule')}>Schedule</span>
            <span className={`page-tab${creativeTab === 'history' ? ' active' : ''}`} onClick={() => setCreativeTab('history')}>Show History</span>
            <span className={`page-tab${creativeTab === 'segments' ? ' active' : ''}`} onClick={() => setCreativeTab('segments')}>Segments</span>
            <span className={`page-tab${creativeTab === 'rankings' ? ' active' : ''}`} onClick={() => setCreativeTab('rankings')}>Power Rankings</span>
            {creativeTab === 'storylines' ? (
              <PageTabDropdown
                label="Storylines"
                active
                items={STORYLINES_SUB_TABS}
                selectedId={storylinesSubTab}
                onSelect={id => setStorylinesSubTab(id as StorylinesSubTab)}
              />
            ) : (
              <span className="page-tab" onClick={() => setCreativeTab('storylines')}>Storylines</span>
            )}
            <span className={`page-tab${creativeTab === 'arcs' ? ' active' : ''}`} onClick={() => setCreativeTab('arcs')}>Arcs</span>
            <span className={`page-tab${creativeTab === 'diary' ? ' active' : ''}`} onClick={() => setCreativeTab('diary')}>Diary</span>
          </div>
        )}
        <div className="content">
          <ErrorBoundary label="PageRouter" resetKey={currentPage}><PageRouter /></ErrorBoundary>
        </div>
      </div>
    </div>
  )
}
