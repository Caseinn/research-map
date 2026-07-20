# Research Map Implementation Tasks

This task list converts the PRD into an executable build plan. Work should proceed from data foundation to usable interface, then visualization, persistence, export, and polish.

## Phase 0: Project Orientation

- [x] Inspect current Svelte/SvelteKit structure.
- [x] Identify main route/component entry points.
- [x] Identify existing styling conventions.
- [x] Identify available dependencies for XML parsing, visualization, icons, and testing.
- [x] Decide whether MVP will call arXiv directly from the browser or through a SvelteKit server route.

## Phase 1: arXiv Data Foundation

### 1.1 Paper Model

- [x] Create a `Paper` TypeScript type.
- [x] Include fields for:
  - `id`
  - `arxivId`
  - `title`
  - `summary`
  - `authors`
  - `published`
  - `updated`
  - `year`
  - `primaryCategory`
  - `categories`
  - `abstractUrl`
  - `pdfUrl`
  - `comment`
  - `journalRef`
  - `bookmarked`

### 1.2 arXiv Query Builder

- [x] Create helper for building arXiv API URLs.
- [x] Support plain topic search using `search_query=all:{query}`.
- [x] Support `start`.
- [x] Support `max_results`.
- [x] Support sort modes:
  - relevance/default
  - newest
  - oldest
- [x] Safely encode query parameters.
- [x] Prevent empty queries.

### 1.3 arXiv Fetch Client

- [x] Create arXiv fetch function.
- [x] Fetch Atom XML via HTTP GET.
- [x] Return raw XML text.
- [x] Handle non-OK HTTP responses.
- [x] Handle network failures.
- [x] Add basic request status model:
  - idle
  - loading
  - success
  - empty
  - error

### 1.4 XML Parser

- [x] Parse Atom XML into paper entries.
- [x] Extract:
  - title
  - summary
  - authors
  - published date
  - updated date
  - arXiv abstract URL
  - PDF URL
  - primary category
  - categories
  - comment
  - journal reference
- [x] Handle missing optional fields.
- [x] Normalize whitespace in titles and summaries.
- [x] Extract `arxivId` from abstract URL.
- [x] Derive `year` from published date.

### 1.5 Fixtures And Validation

- [ ] Add a sample arXiv Atom response fixture.
- [ ] Add parser validation or tests if test setup already exists.
- [ ] Verify parser output matches expected `Paper[]`.
- [ ] Confirm behavior for:
  - no entries
  - missing PDF link
  - missing author
  - multiple categories
  - long abstract

## Phase 2: Basic Research UI

### 2.1 Search Controls

- [x] Build search input.
- [x] Add submit button.
- [x] Submit on Enter.
- [x] Add result count selector.
- [x] Add sort selector.
- [x] Disable submit for empty query.
- [x] Show current query state.

### 2.2 Result States

- [x] Build initial empty state.
- [x] Build loading state.
- [x] Build API error state.
- [x] Build no-results state.
- [x] Build filtered-empty state.

### 2.3 Paper List

- [x] Build paper list component.
- [x] Show title.
- [x] Show authors.
- [x] Show year.
- [x] Show primary category.
- [x] Show abstract preview.
- [x] Support item selection.
- [x] Highlight selected item.
- [x] Keep long text visually contained.

### 2.4 Paper Detail Panel

- [x] Build detail panel component.
- [x] Show full paper title.
- [x] Show authors.
- [x] Show published date.
- [x] Show updated date.
- [x] Show primary category.
- [ ] Show all categories.
- [x] Show full abstract.
- [x] Show arXiv page link.
- [x] Show PDF link when available.
- [x] Show comment when available.
- [x] Show journal reference when available.

## Phase 3: Filtering And Sorting

### 3.1 Category Filter

- [x] Derive unique categories from loaded papers.
- [x] Add category filter UI.
- [ ] Support selecting one or more categories.
- [x] Update list and map together.
- [ ] Add clear filter action.

### 3.2 Year Filter

- [x] Derive year range from loaded papers.
- [x] Add year filter UI.
- [ ] Support selecting year or range.
- [x] Update list and map together.
- [ ] Handle papers with missing year.

### 3.3 Text Filter

- [x] Add filter within current results.
- [x] Match against title.
- [x] Match against authors.
- [x] Match against abstract.
- [x] Keep filter local to current loaded results.

### 3.4 Sorting

- [x] Sort by relevance/default order.
- [x] Sort by newest.
- [x] Sort by oldest.
- [ ] Ensure sorting applies after filters.
- [ ] Keep selected paper stable when possible.

## Phase 4: Research Map Visualization

### 4.1 Map Data Preparation

- [ ] Convert filtered papers into map nodes.
- [ ] Assign node category.
- [ ] Assign node year.
- [ ] Assign stable position.
- [ ] Assign category color.
- [ ] Assign node size.

### 4.2 MVP Map Layout

- [ ] Implement category-based lanes.
- [ ] Position papers within each category.
- [ ] Represent year or rank visually.
- [ ] Render node labels or tooltips.
- [ ] Add legend for categories.
- [ ] Keep layout stable across filter changes.

### 4.3 Map Interaction

- [ ] Click node to select paper.
- [ ] Hover node to show compact metadata.
- [ ] Highlight selected node.
- [ ] Sync selected node with paper list.
- [ ] Support keyboard or accessible fallback via list.

### 4.4 Responsive Behavior

- [ ] Ensure map works on desktop.
- [ ] Ensure map does not break on tablet.
- [ ] Provide mobile fallback or tabbed view.
- [ ] Avoid overlapping labels.
- [ ] Keep controls usable at small widths.

## Phase 5: Bookmarks

### 5.1 Bookmark State

- [ ] Add bookmark action to paper list.
- [x] Add bookmark action to detail panel.
- [x] Store bookmarks in local storage.
- [x] Restore bookmarks on page load.
- [x] Keep bookmark state synced across views.

### 5.2 Saved Papers View

- [ ] Add saved/bookmarked papers view.
- [ ] Show bookmarked papers even after search state changes.
- [ ] Allow unbookmarking from saved view.
- [ ] Show empty saved state.

## Phase 6: Export

### 6.1 Export Selection

- [ ] Decide export source:
  - bookmarked papers
  - selected paper
  - filtered results
- [ ] Add export control.
- [ ] Disable export when there is nothing to export.

### 6.2 Markdown Export

- [ ] Create Markdown exporter.
- [ ] Include title.
- [ ] Include authors.
- [ ] Include published date.
- [ ] Include category.
- [ ] Include arXiv URL.
- [ ] Include PDF URL when available.
- [ ] Include abstract.
- [ ] Trigger file download or copy-to-clipboard.

### 6.3 Optional Export Formats

- [ ] Add JSON export.
- [ ] Add BibTeX export.

## Phase 7: Query History

- [ ] Store recent query strings in local storage.
- [ ] Limit history to 10 items.
- [ ] Avoid duplicate history entries.
- [ ] Show recent searches near search input.
- [ ] Allow rerun by clicking a recent search.
- [ ] Allow clearing history.

## Phase 8: UX Polish

### 8.1 Visual Design

- [ ] Create a focused research-tool layout.
- [ ] Avoid landing-page treatment.
- [ ] Use restrained but clear color palette.
- [ ] Ensure map colors are distinct.
- [ ] Use icons for common actions where available.
- [ ] Keep cards and panels compact.

### 8.2 Copy

- [ ] Write concise empty state text.
- [ ] Write useful error messages.
- [ ] Label filters clearly.
- [ ] Make map legend understandable.
- [ ] Avoid overclaiming citation or semantic meaning.

### 8.3 Accessibility

- [ ] Add accessible labels to search, filters, and buttons.
- [ ] Ensure keyboard interaction for search and list.
- [ ] Ensure focus states are visible.
- [ ] Ensure color contrast is readable.
- [ ] Avoid color-only state communication.

### 8.4 Responsiveness

- [ ] Validate desktop layout.
- [ ] Validate tablet layout.
- [ ] Validate mobile layout.
- [ ] Ensure long titles do not overflow.
- [ ] Ensure buttons and controls do not overlap.

## Phase 9: Testing And Verification

### 9.1 Manual Test Queries

- [ ] Test `machine learning`.
- [ ] Test `quantum computing`.
- [ ] Test `diffusion model`.
- [ ] Test `graph neural network`.
- [ ] Test query with no likely results.
- [ ] Test empty query.

### 9.2 Functional Checks

- [ ] Search returns results.
- [ ] Loading state appears.
- [ ] Error state appears on failed request.
- [ ] List renders correctly.
- [ ] Detail panel updates on selection.
- [ ] Filters update results.
- [ ] Sorting works.
- [ ] Map updates with filtered results.
- [ ] Bookmark persists after refresh.
- [ ] Export produces valid Markdown.

### 9.3 Technical Checks

- [ ] Run formatter.
- [ ] Run linter.
- [ ] Run typecheck.
- [ ] Run tests if available.
- [ ] Confirm no console errors during normal usage.

## Phase 10: Post-MVP Roadmap

### Semantic Discovery

- [ ] Add keyword extraction from titles and abstracts.
- [ ] Add semantic clustering.
- [ ] Add automatic cluster labels.
- [ ] Add related-query suggestions.

### AI Assistance

- [ ] Add short paper summaries.
- [ ] Add compare-selected-papers feature.
- [ ] Add reading order recommendations.
- [ ] Add research gap suggestions.

### Citation Enrichment

- [ ] Investigate external citation data sources.
- [ ] Add references/cited-by data where available.
- [ ] Add citation graph mode.
- [ ] Clearly distinguish metadata map from citation graph.

### Workspace

- [ ] Add saved maps.
- [ ] Add notes.
- [ ] Add tags.
- [ ] Add shareable links.
- [ ] Add user accounts.

## First Recommended Sprint

The first sprint should stop when the app can search arXiv, parse real results, and show a useful list/detail interface.

Sprint 1 scope:

- [x] Paper type.
- [x] arXiv URL builder.
- [x] arXiv fetch function.
- [x] Atom XML parser.
- [x] Search input.
- [x] Results list.
- [x] Detail panel.
- [x] Loading, empty, and error states.

Do not start the map visualization until this data loop is working.
