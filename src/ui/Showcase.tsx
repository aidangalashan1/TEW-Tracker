import { useState } from 'react'
import { Badge, Button, Card, Checkbox, DataTable, Divider, EmptyState, FormField, Grid, LoadingState, Page, PageHeader, SearchInput, Section, Select, StatCard, Tabs, Textarea, Toggle, Toolbar } from './index'

/** Visual catalogue for checking shared UI variants during development. */
export function UIShowcase() {
  const [query, setQuery] = useState('')
  const [enabled, setEnabled] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  return <Page className="ui-showcase">
    <PageHeader eyebrow="Developer reference" title="UI component library"
      description="Shared building blocks for consistent TEW Tracker pages."
      actions={<Badge tone="success">Core library</Badge>} />
    <Section title="Actions" description="Standard action hierarchy and sizes.">
      <div className="ui-showcase__row">
        <Button variant="primary">Primary</Button><Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button><Button variant="danger">Danger</Button>
        <Button size="sm">Small</Button><Button loading>Loading</Button>
      </div>
    </Section>
    <Divider />
    <Section title="Status labels">
      <div className="ui-showcase__row">
        <Badge>Neutral</Badge><Badge tone="accent">Accent</Badge><Badge tone="success">Success</Badge>
        <Badge tone="warning">Warning</Badge><Badge tone="danger">Danger</Badge><Badge tone="info">Info</Badge>
      </div>
    </Section>
    <Divider />
    <Section title="Cards and metrics">
      <Grid minColumnWidth="170px">
        <StatCard label="Roster size" value="128" detail="Across all active divisions" tone="accent" />
        <StatCard label="Champions" value="8" detail="Current title holders" tone="success" />
        <Card><strong>Standard card</strong><p className="ui-showcase__muted">A reusable content surface.</p></Card>
      </Grid>
    </Section>
    <Divider />
    <Section title="Forms and filters">
      <Toolbar>
        <div className="ui-toolbar__group">
          <SearchInput aria-label="Filter workers" value={query} onChange={event => setQuery(event.target.value)} onClear={() => setQuery('')} />
          <Select aria-label="Division" value="all" onChange={() => undefined} options={[{ value: 'all', label: 'All divisions' }, { value: 'main', label: 'Main event' }, { value: 'tag', label: 'Tag team' }]} />
        </div>
        <Checkbox label="Include inactive" defaultChecked />
      </Toolbar>
      <div className="ui-showcase__grid">
        <FormField label="Notes" htmlFor="ui-showcase-notes" hint="A short helper message.">
          <Textarea id="ui-showcase-notes" rows={3} placeholder="Add a note…" />
        </FormField>
        <Toggle label="Enable example setting" description="Controlled on/off state." checked={enabled} onChange={setEnabled} />
      </div>
    </Section>
    <Divider />
    <Section title="Tabs">
      <Tabs value={activeTab} onChange={setActiveTab} ariaLabel="Example tabs" tabs={[
        { id: 'overview', label: 'Overview', content: 'Overview panel content.' },
        { id: 'history', label: 'History', content: 'Historical panel content.' },
        { id: 'disabled', label: 'Unavailable', content: 'Unavailable.', disabled: true },
      ]} />
    </Section>
    <Divider />
    <Section title="Data table" description="Sortable columns, consistent density and empty states.">
      <DataTable rows={[{ name: 'Alex Morgan', role: 'Main Event', grade: 91 }, { name: 'Jamie Stone', role: 'Tag Team', grade: 78 }, { name: 'Riley Hart', role: 'Midcard', grade: 84 }]}
        getRowKey={row => row.name} columns={[
          { key: 'name', header: 'Worker', render: row => row.name, sortValue: row => row.name },
          { key: 'role', header: 'Division', render: row => row.role, sortValue: row => row.role },
          { key: 'grade', header: 'Grade', render: row => row.grade, sortValue: row => row.grade, align: 'right' },
        ]} />
    </Section>
    <Divider />
    <Section title="Search and states">
      <div className="ui-showcase__row">
        <SearchInput aria-label="Example search" value={query} onChange={event => setQuery(event.target.value)} onClear={() => setQuery('')} />
        <LoadingState label="Loading example" compact />
      </div>
      <EmptyState title="Nothing to display" description="Use this state when a page has no matching records." />
    </Section>
  </Page>
}
