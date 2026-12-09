# Shared UI library

Reusable React UI primitives live in src/ui/. Import from the barrel file.

## Principles
- Build new pages from these shared primitives before creating page-specific equivalents.
- Keep the existing TEW Tracker visual language and CSS variables; do not introduce a competing theme or UI framework.
- Prefer semantic variants and explicit props over one-off inline styling.
- Components provide presentation and accessible interaction primitives. Data fetching, navigation, domain rules and page state remain in their owning feature.
- Add a primitive here only when it is reusable across multiple features. Keep specialised worker, company and booking concepts in domain components.
- Preserve existing class names and styles while migrating. A migration should not change behaviour unless that change is intentional and tested.

## Available primitives
- Page, Grid and Stack: standard page spacing and responsive layout composition.
- Button and IconButton: consistent actions, sizes, focus states and disabled/loading behaviour.
- Badge: neutral and semantic status labels.
- Card: standard bordered surface.
- PageHeader and Section: shared page and section hierarchy.
- StatCard: dashboard metric display.
- EmptyState and LoadingState: consistent asynchronous and no-data states.
- SearchInput: controlled search field with optional clear action.
- Divider: standard separator.

## Styling
The library stylesheet is loaded once from src/styles/global.css. It uses the existing design tokens in design-tokens.css; do not import ui.css from individual pages.

## Next additions
Next, audit existing modal/dialog and complex table implementations before consolidating them. DataTable is the baseline for straightforward tabular views; virtualised roster tables, server-side sorting and advanced column management should remain specialised until their shared requirements are mapped. Add TEW-specific worker/company components only after identifying stable domain presentation patterns. The showcase component is available as UIShowcase from src/ui/Showcase; it should be exposed through a developer-only route once the app's navigation and route conventions are confirmed. Avoid copying bespoke page behaviour into generic primitives.
