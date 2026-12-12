# Shared UI library

Reusable React UI primitives live in src/ui/. Import from the barrel file.

## Principles
- Build new pages from these shared primitives before creating page-specific equivalents.
- Keep the existing TEW Tracker visual language and CSS variables; do not introduce a competing theme or UI framework.
- Prefer semantic variants and explicit props over one-off inline styling.
- Components provide presentation and accessible interaction primitives. Data fetching, navigation, domain rules and page state remain in their owning feature.
- Add a primitive here only when it is reusable across multiple features. Keep specialised worker, company and booking concepts in domain components.
- Preserve existing class names and styles while migrating. A migration should not change behaviour unless that change is intentional and tested.
- Treat the currently shipped page as the visual source of truth. Shared primitives must adapt to established page measurements, not force a redesign.
- Migrate one page at a time. Keep specialised controls, virtualised tables, dense data layouts and feature-specific interactions in place unless a separate audit proves a shared replacement is equivalent.
- Before accepting a migration, compare the old and new page at the same window size and UI scale. Check typography, spacing, surface colours, borders, density, alignment, responsive behaviour, keyboard interaction and all existing actions.
- If a shared primitive's default styling differs from an established page, use a narrowly-scoped compatibility class while migrating. Do not silently change the default primitive to suit one page or restyle the old page to fit the primitive.

## Available primitives
- Page and PageScaffold: standard page composition, header/toolbar/content slots and a predictable flex/scroll contract without imposing a visual redesign.
- Grid and Stack: standard responsive layout composition.
- FilterBar: shared semantic wrapper that retains the established `.filter-bar` styling.
- Button and IconButton: consistent actions, sizes, focus states and disabled/loading behaviour.
- Badge: neutral and semantic status labels.
- Card: standard bordered surface.
- PageHeader and Section: shared page and section hierarchy.
- Dialog: portal-based shell using the established modal class names, with accessible dialog labelling and optional footer/body styling.
- Tabs: controlled tab navigation with keyboard support.
- Toolbar: shared layout for page actions and filters.
- FormField, Select, Textarea, Checkbox and Toggle: labelled form and filter controls.
- SearchInput: controlled search field with optional clear action.
- DataTable: typed client-side sortable table for straightforward datasets; not a replacement for virtualised or domain-specific tables.
- StatCard: dashboard metric display.
- EmptyState and LoadingState: consistent asynchronous and no-data states.
- Divider: standard separator.

## Styling
The library stylesheet is loaded once from src/styles/global.css. It uses the existing design tokens in design-tokens.css; do not import ui.css from individual pages.

## Migration notes
- Settings is the first low-risk page-shell migration. Its existing 22px heading, 13px muted subtitle, 20px header spacing, 16px card padding and 4px card radius are retained through page-scoped compatibility styles. The settings controls, section layout, profile manager and all handlers remain unchanged.
- The worker roster is not a suitable first migration target: its dense roster view, advanced filtering/column behaviour and performance-sensitive table need a dedicated audit before any replacement is considered.
- Worker profiles contain domain-specific sections and presentation components; retain those until a component-by-component visual mapping is available.
- Dialog is the first shared modal shell. DiarySegmentModal and ArcItemModal now use it while retaining their original 560px widths, body padding/scroll heights, footer layouts, staged-edit flows and all existing Save/Cancel/Remove/Confirm actions. ArcItemModal's separate CardEditor portal remains unchanged. Do not assume a dialog is compatible based on its outer markup alone: inspect its focus, keyboard, backdrop, nested-overlay and submit/cancel behaviour before migrating it. Other dialogs remain untouched until individually mapped. DataTable is only a baseline for straightforward tables; virtualised roster tables, server-side sorting and advanced column management remain specialised until their requirements are mapped.
- A wider presentation sweep confirmed several shared foundations already exist and should remain the source of truth: `GenderIcon` owns TEW gender-code mapping, finance modules share their KPI/legend/chart building blocks, `UpcomingShowPicker` is reused by storyline flows, and `LinkedSegmentSummary` is shared by arc/storyline views. Do not duplicate these in the generic UI package.
- Keep the richer portal-based `Tooltip` distinct from lightweight CSS `data-tooltip` hints; they have different interaction and content requirements. Likewise, retain the worker-profile `SectionCard` styling rather than replacing it with the generic Card surface, and keep the virtualised roster table specialised.
- A wider presentation sweep also consolidated portrait loading/fallbacks in `ImageFrame`, fractional stars in `StarRating`, and face/heel marks in `FaceHeelIndicator`. These are domain-level shared components, not generic UI primitives.
- Keep TEW-specific presentation in domain components rather than expanding the generic UI layer. `src/components/RatingPill.tsx` is the first shared domain primitive: roster and worker-profile rating badges use the same rating-format logic but retain their distinct established colour scales and font sizes. `src/components/StarRating.tsx` centralises fractional star drawing for general star displays and roster member cards; callers retain control of gold/silver eligibility and sizing. `src/components/FaceHeelIndicator.tsx` shares the face/heel icon and label between roster cells and member cards while allowing each context to retain its established size and colour token. `src/components/ImageFrame.tsx` centralises image loading, error handling and the standard placeholder for both lightweight person images and full worker portraits, while preserving custom class-based roster layouts. The worker profile's form-summary badges and chart tooltip now use the same primitive with their original compact sizing. `MemberCard` remains a good example of a specialised component shared by the two matching roster subviews. Avoid copying bespoke page behaviour into generic primitives.


### Entity detail composition
- `EntityPanel` provides the repeated secondary-surface content panel used inside entity detail pages. Its defaults retain the legacy `var(--bg-secondary)` background, 8px radius and `12px 16px` padding; callers retain control of section contents and can use scoped style/class overrides for spacing or flex layout. It is now used for the repeated panels in ShowProfile, StorylineProfile, PastShowProfile, EventProfile, PlannedStorylineProfile, ShowEpisodeProfile and BeltProfile; page-specific contents and behaviour remain in their owning views. BeltProfile and the episode/event profiles pass through their existing flex sizing as scoped overrides.
- `EntityHeader` provides the established identity/hero panel used across worker-adjacent show, episode and storyline detail views. Its default measurements match the existing 16px gap, 20px bottom spacing, secondary background, 12px radius and `16px 20px` padding. Callers own the contents and can apply scoped style/class overrides where a profile differs.
- ShowProfile, StorylineProfile, PlannedStorylineProfile, ShowEpisodeProfile, PastShowProfile, EventProfile and BeltProfile now use EntityHeader. BeltProfile supplies a scoped 12px bottom margin to preserve its original spacing. Only the repeated outer panel is shared; entity-specific logos, metadata, ratings, actions and information density remain in their original pages.

### Page-level adoption
- DiaryTab now uses PageScaffold for its content/scroll region and FilterBar for its existing entry-count/action row. The legacy padding, filter-bar styling, table markup and row interactions are retained.
- ScheduleTab now uses PageScaffold for its content/scroll region, retaining its existing 20px padding, month grouping, show rows, logo fallback and Add Segment action.
- ShowHistoryTab and SegmentsTab now use PageScaffold for their scroll/content regions while retaining their original 20px padding, month grouping, show cards, segment rendering, navigation and loading states.
- StorylinesTab now uses PageScaffold for its existing scroll/content region, retaining the list/beats sub-tab split, in-flow action row, archived-storyline toggle, cards and storyline-ideas workflow.
- WorkerSearchPage now uses PageScaffold for its count/filter toolbar and roster-table content. The existing toolbar markup, filter popover, persisted filters and specialised virtualised roster table are unchanged.
- ArcsTab now uses PageScaffold for its scroll/content region and FilterBar for its existing worker count, search, no-arcs toggle and grouping action. The legacy `.filter-bar` class, filter-panel behaviour, editable table, grouped rows and arc-item workflows are retained; the virtualised worker roster is not involved or replaced.
- The ScheduleTab migration also removed a duplicated empty-state message that was rendered twice when no shows were scheduled.
- These are structural migrations only. Do not use PageScaffold as a reason to force identical page headers or filter controls onto screens with different navigation and density requirements. The remaining page-level candidates are dashboard summary regions and any genuinely repeated workspace-level layouts; audit each for genuine repetition before adding another abstraction. The roster's filter/column controls remain specialised and must not be separated from their virtualised table without a dedicated behaviour and performance audit.
