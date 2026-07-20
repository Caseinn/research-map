# Product Requirements Document: Research Map

## 1. Overview

Research Map is a web application that helps users explore academic papers from arXiv through an interactive visual map. Instead of reading a flat list of search results, users can enter a research topic and quickly understand the surrounding paper landscape: key papers, authors, categories, publication years, and thematic clusters.

The first version uses the arXiv API as the primary data source. The app fetches paper metadata from arXiv, parses the Atom XML response, normalizes the results, and presents them through a combination of visual map, searchable list, filters, and detail views.

The product should feel like a practical research discovery tool, not a generic AI chatbot or static search page.

## 2. Product Positioning

### Product Statement

Research Map is a visual arXiv explorer for literature discovery.

### One-Line Pitch

Search any research topic and instantly see the shape of the arXiv paper landscape as an interactive map.

### Product Category

- Academic research discovery
- Literature exploration
- Visual knowledge mapping
- arXiv metadata browser

### Differentiation

Most academic search tools display papers in a linear ranking. Research Map turns the same type of metadata into an exploratory interface that helps users compare papers, identify clusters, spot recent work, and save useful references faster.

## 3. Goals

### MVP Goals

- Let users search arXiv by topic.
- Display paper metadata in a clean, useful interface.
- Provide an interactive map that groups papers visually.
- Let users inspect paper details without leaving the page.
- Let users filter, sort, bookmark, and export selected papers.
- Keep the app useful even without login, AI summarization, or paid APIs.

### Product Goals

- Reduce the time needed to understand a research area.
- Help users discover adjacent papers and categories.
- Make arXiv exploration more visual and less repetitive.
- Create a foundation for future semantic clustering, summarization, and citation enrichment.

### Business / Project Goals

- Build a strong demoable MVP using a public API.
- Keep the first implementation technically achievable.
- Avoid depending on fragile scraping or unavailable citation data.
- Create a product that can later evolve into a serious research workspace.

## 4. Non-Goals

The MVP will not include:

- Full citation graph generation.
- PDF parsing or full-text indexing.
- AI-generated summaries of full papers.
- Account system or authentication.
- Multi-user collaboration.
- Real-time collaboration.
- Paid dataset integrations.
- Browser extension support.
- Peer review quality scoring.
- Journal impact metrics.

These features may be considered after the core arXiv exploration workflow is working.

## 5. Target Users

### Primary Persona: Research Explorer

Users who need to understand a research topic quickly.

Examples:

- Undergraduate or graduate students starting a literature review.
- Independent learners exploring a technical field.
- Engineers researching applied ML, robotics, systems, or other technical domains.
- Researchers looking for recent papers around a topic.

Needs:

- Find relevant papers quickly.
- See what subtopics exist.
- Understand which categories or years dominate a topic.
- Save papers for later reading.
- Export selected papers into notes.

Pain points:

- Search results are too linear.
- Abstracts are time-consuming to compare.
- It is hard to spot clusters from a list.
- Useful papers get lost across tabs.
- Exporting useful references is manual.

### Secondary Persona: Technical Builder

Users building prototypes, papers, reports, or engineering plans who need research support.

Needs:

- Quickly gather source material.
- Compare recent approaches.
- Export links and metadata.
- Understand where a topic is active.

### Future Persona: Research Team

Small teams that want shared maps, annotations, and saved research spaces.

This persona is not part of MVP implementation, but the product should not block this future direction.

## 6. User Problems

### Problem 1: arXiv Search Is Useful But Flat

arXiv search can return many relevant papers, but users must inspect results one by one. This makes it difficult to see structure across the result set.

### Problem 2: Research Areas Are Hard To Scope

When starting a new topic, users often do not know:

- Which subfields are involved.
- Which papers are recent.
- Which authors appear repeatedly.
- Which categories dominate the result set.
- Which papers are worth opening first.

### Problem 3: Comparing Papers Takes Too Many Tabs

Users often open many arXiv pages in browser tabs, then lose context. A single workspace for search, inspection, bookmarking, and export reduces this friction.

### Problem 4: Reference Collection Is Manual

Users often copy paper titles, links, authors, and abstracts manually into notes. Exporting selected results should be built into the flow.

## 7. Core User Journey

### Journey: Explore A Research Topic

1. User opens Research Map.
2. User enters a topic, keyword, or phrase.
3. App sends a query to the arXiv API.
4. App receives Atom XML and parses paper entries.
5. App normalizes paper metadata.
6. App displays results as an interactive map and list.
7. User filters results by year, category, author, or keyword.
8. User clicks a paper node or list item.
9. App opens a detail panel with title, authors, abstract, category, dates, and links.
10. User bookmarks useful papers.
11. User exports selected papers to Markdown, BibTeX, or JSON.

### Journey: Find Recent Work

1. User searches a topic.
2. User sorts by newest.
3. User filters to recent years.
4. User reviews clusters with recent activity.
5. User opens PDFs or saves selected papers.

### Journey: Build A Reading List

1. User searches multiple related queries.
2. User bookmarks promising papers.
3. User reviews bookmarked papers.
4. User exports them into a research note.

## 8. MVP Scope

### Must Have

- Search input for arXiv query.
- Query execution against arXiv API.
- Atom XML parsing.
- Paper result normalization.
- Map visualization of paper results.
- List view of paper results.
- Paper detail panel.
- Filters for category and year.
- Sort by relevance, newest, and oldest.
- Bookmark selected papers in local browser storage.
- Export selected papers to Markdown.
- Empty, loading, success, and error states.
- Basic API rate-limit awareness.

### Should Have

- Author filter.
- Result count selector.
- PDF and arXiv page links.
- Export to JSON.
- Query history stored locally.
- Responsive desktop and mobile layouts.
- Keyboard-friendly search flow.

### Could Have

- BibTeX export.
- Duplicate detection across searches.
- Lightweight keyword extraction from titles and abstracts.
- Cluster labels generated from frequent terms.
- Dark mode.
- Shareable URL containing the current query.

### Will Not Have In MVP

- User accounts.
- Server-side database.
- Full text PDF processing.
- Citation graph.
- AI summaries.
- Collaboration.
- Notifications.

## 9. Functional Requirements

### 9.1 Search

Users must be able to enter a topic and retrieve arXiv papers.

Requirements:

- Search input accepts plain text.
- Empty queries are not submitted.
- User can submit by pressing Enter or clicking a search button.
- App displays loading state during request.
- App displays a readable error when the request fails.
- App displays an empty state when no papers are found.
- App supports configurable result count, defaulting to 25.
- App should use safe query encoding before sending requests.

Example arXiv request:

```text
http://export.arxiv.org/api/query?search_query=all:electron&start=0&max_results=10
```

MVP query behavior:

- Use `search_query=all:{query}` for simple topic search.
- Use `start=0`.
- Use `max_results` from user selection or default.
- Prefer sorting by arXiv relevance unless the user chooses date sorting.

### 9.2 arXiv Data Fetching

The app must retrieve data from the arXiv API.

Requirements:

- Use HTTP GET requests.
- Respect arXiv API usage expectations.
- Avoid unnecessary repeated requests for the same query.
- Cache recent query results in memory during the session.
- Handle XML responses.
- Handle malformed or incomplete entries gracefully.

Important arXiv response fields:

- `entry.id`
- `entry.published`
- `entry.updated`
- `entry.title`
- `entry.summary`
- `entry.author.name`
- `entry.link`
- `arxiv:primary_category`
- `category`
- `arxiv:comment`
- `arxiv:journal_ref`

### 9.3 Paper Normalization

The app must normalize arXiv entries into a consistent internal paper model.

Suggested model:

```ts
type Paper = {
  id: string;
  arxivId: string;
  title: string;
  summary: string;
  authors: string[];
  published: string;
  updated: string;
  year: number | null;
  primaryCategory: string | null;
  categories: string[];
  abstractUrl: string;
  pdfUrl: string | null;
  comment: string | null;
  journalRef: string | null;
  bookmarked: boolean;
};
```

Normalization rules:

- Trim excessive whitespace in titles and summaries.
- Extract `arxivId` from the arXiv abstract URL when possible.
- Convert dates into display-friendly format.
- Derive `year` from `published`.
- Prefer the link with `title="pdf"` for PDF URL.
- Use `entry.id` as fallback abstract URL.
- Use an empty array when no authors are present.

### 9.4 Map View

The app must present papers as an interactive visual map.

MVP map behavior:

- Each paper is represented as a node.
- Nodes are grouped by primary category or year.
- Node size may represent recency, author count, or result rank.
- Node color should represent primary category.
- Clicking a node opens the paper detail panel.
- Hovering a node shows a compact tooltip with title, year, and category.
- Selected node is visually distinct.

Map layout options:

- Force-directed layout.
- Category columns.
- Year timeline clusters.

Recommended MVP approach:

- Start with a deterministic category-and-year layout instead of a complex physics simulation.
- Group papers by category horizontally.
- Position papers by year vertically or along a secondary axis.
- This keeps the UI understandable and easier to test.

Future map behavior:

- Semantic clustering based on embeddings.
- Citation edges.
- Author collaboration edges.
- Topic labels.
- Cluster summaries.

### 9.5 List View

The app must also show a scannable list of paper results.

Requirements:

- Display title, authors, year, category, and abstract preview.
- User can click a list item to open the detail panel.
- Selected list item should match selected map node.
- List should respect active filters and sorting.
- Long titles and abstracts should be truncated cleanly.

### 9.6 Detail Panel

When a user selects a paper, the app must show a detail panel.

Requirements:

- Show title.
- Show authors.
- Show published and updated dates.
- Show primary category and all categories.
- Show full abstract.
- Show arXiv page link.
- Show PDF link when available.
- Show bookmark action.
- Show export selection state.

### 9.7 Filters

Users must be able to narrow the result set.

MVP filters:

- Category filter.
- Year filter.
- Sort control.

Should-have filters:

- Author filter.
- Text filter within current results.

Filter behavior:

- Filters update map and list together.
- Active filters are visible.
- User can clear all filters.
- Empty filtered state is handled gracefully.

### 9.8 Bookmarks

Users must be able to save useful papers locally.

Requirements:

- Bookmark button is available in detail panel and list row.
- Bookmarks persist in local browser storage.
- Bookmarked papers remain accessible after page refresh.
- User can remove bookmarks.
- Export can target bookmarked or manually selected papers.

MVP storage:

- Use `localStorage`.
- No backend account storage.

### 9.9 Export

Users must be able to export selected or bookmarked papers.

MVP export format: Markdown.

Markdown export should include:

- Paper title.
- Authors.
- Published year/date.
- arXiv URL.
- PDF URL when available.
- Abstract.
- Category.

Example:

```md
## Paper Title

- Authors: Jane Doe, John Smith
- Published: 2024-01-15
- Category: cs.AI
- arXiv: https://arxiv.org/abs/...
- PDF: https://arxiv.org/pdf/...

Abstract text...
```

Should-have export formats:

- JSON.
- BibTeX.

### 9.10 Query History

The app should remember recent searches locally.

Requirements:

- Store recent query strings in local storage.
- Show recent searches near the search input.
- Clicking a recent search reruns it.
- Limit history to the latest 10 queries.

This can be deferred if the MVP schedule is tight.

## 10. UX Requirements

### UX Principles

- The first screen should be the actual research tool, not a marketing landing page.
- Search should be the dominant primary action.
- Results should appear quickly and remain scannable.
- Map and list should stay synchronized.
- The interface should support exploration without forcing users into a rigid workflow.
- The app should feel quiet, technical, and focused.

### Primary Layout

Recommended desktop layout:

- Top search and controls bar.
- Left or central map area.
- Right paper detail panel.
- Bottom or side list view depending on available space.

Recommended mobile layout:

- Search bar at top.
- Tabs for Map, List, and Saved.
- Detail panel opens as a full-screen sheet or separate view.

### Required States

- Initial state: prompt user to search a topic.
- Loading state: show request progress.
- Results state: show map, list, and filters.
- Empty state: explain that no papers matched the query.
- Error state: explain that arXiv data could not be loaded.
- Filtered empty state: explain that filters removed all results.
- Saved state: show bookmarked papers.

### Accessibility

- Search input must have accessible label.
- Buttons must have clear labels or tooltips.
- Keyboard users must be able to search and inspect list results.
- Color should not be the only indicator for category or selection.
- Text contrast should be readable.

## 11. Data Source: arXiv API

### API Purpose

The arXiv API provides programmatic access to arXiv paper metadata and search results through HTTP requests. It returns data in Atom 1.0 XML format.

### Primary Endpoint

```text
http://export.arxiv.org/api/query
```

### Basic Query Parameters

- `search_query`: search expression.
- `start`: result offset.
- `max_results`: number of results to return.

Example:

```text
http://export.arxiv.org/api/query?search_query=all:electron&start=0&max_results=10
```

### Data Limitations

The arXiv API provides useful metadata, but it does not directly provide everything needed for a full research graph.

Available in MVP:

- Paper title.
- Authors.
- Abstract.
- Published date.
- Updated date.
- arXiv abstract link.
- PDF link.
- Primary category.
- Additional categories.
- Comments.
- Journal reference when available.

Not directly available from basic API:

- Citation count.
- References cited by the paper.
- Papers that cite this paper.
- Full paper text.
- Semantic embeddings.
- Peer review status.

### Implications

The MVP map should not claim to be a true citation graph. It should be positioned as a metadata-based research map. Edges and clusters should be based on available signals such as category, year, authors, and lightweight keyword overlap.

## 12. Technical Requirements

### Frontend

The current repository appears to be a Svelte/SvelteKit project. The implementation should use existing project conventions.

Frontend responsibilities:

- Search UI.
- API request orchestration.
- XML parsing.
- Paper normalization.
- State management.
- Map rendering.
- Detail panel.
- Bookmarks.
- Export.

### Backend

MVP can be frontend-only if arXiv API access works from the browser and CORS allows it.

If browser access is blocked or unreliable, add a lightweight SvelteKit server route:

```text
GET /api/arxiv/search?q={query}&maxResults={count}
```

Server route responsibilities:

- Encode query.
- Fetch from arXiv.
- Parse or forward response.
- Normalize errors.
- Optionally cache responses.

### Parsing

Use a structured XML parser where possible. Avoid brittle string parsing.

Browser option:

- `DOMParser`.

Server option:

- XML parser package if already available.
- Native XML parsing if practical.

### State Management

MVP state can be local component state or Svelte stores.

Suggested state groups:

- Current query.
- Search status.
- Raw/normalized papers.
- Active filters.
- Selected paper.
- Bookmarked papers.
- Export selection.
- Query history.

### Persistence

Use browser local storage for:

- Bookmarks.
- Query history.
- User display preferences.

Do not store:

- Sensitive user data.
- Account information.
- Private notes in MVP unless clearly disclosed.

## 13. Suggested Architecture

### Modules

Suggested file/module responsibilities:

- `arxivClient`: builds arXiv requests and fetches data.
- `arxivParser`: parses Atom XML into raw entries.
- `paperNormalizer`: converts raw entries into `Paper`.
- `paperFilters`: applies filters and sorting.
- `bookmarkStore`: persists bookmarks.
- `exporters`: creates Markdown/JSON/BibTeX output.
- `ResearchMap`: renders map visualization.
- `PaperList`: renders list view.
- `PaperDetail`: renders selected paper.
- `SearchControls`: handles query and filters.

### Data Flow

```text
Search input
  -> arXiv client
  -> Atom XML response
  -> parser
  -> normalized Paper[]
  -> filters/sorting
  -> map + list + detail panel
  -> bookmarks/export
```

## 14. Map Logic

### MVP Clustering Signals

Use metadata available from arXiv:

- Primary category.
- Publication year.
- Author overlap.
- Keyword overlap from title and summary.

### Recommended MVP Layout

Use category lanes:

- X-axis: primary category.
- Y-axis: publication year or result rank.
- Node color: category.
- Node size: recency or author count.

This produces a stable, explainable visualization without needing advanced graph data.

### Future Graph Edges

Possible future edge types:

- Same author.
- Same category.
- Shared keywords.
- Citation relationship from external data source.
- Semantic similarity from embeddings.

## 15. Success Metrics

### MVP Product Metrics

- Search completion rate.
- Average time from query to first paper interaction.
- Number of papers opened per search.
- Bookmark rate.
- Export rate.
- Filter usage rate.

### Qualitative Success Criteria

- Users can understand the broad shape of a topic within one minute.
- Users can identify at least a few useful papers without opening multiple browser tabs.
- Users understand that the map is based on arXiv metadata, not citation data.
- The product feels faster than manually browsing arXiv search results.

### Technical Metrics

- Search response renders within acceptable time for 25-50 results.
- No crashes on malformed or missing metadata.
- Local bookmarks persist reliably.
- Export output is valid and readable.

## 16. Risks

### API Limitations

Risk:

The arXiv API does not provide citation data or full text.

Mitigation:

Position the MVP as metadata-based exploration. Avoid calling the visualization a citation graph.

### CORS Or Network Issues

Risk:

Direct browser requests to arXiv may be blocked or inconsistent.

Mitigation:

Use a SvelteKit server route as a proxy if needed.

### Visualization Overpromising

Risk:

Users may assume map edges mean true citation or semantic relationships.

Mitigation:

Use clear labels and legends. In MVP, prefer grouping over complex graph edges.

### Search Quality

Risk:

Simple keyword search may return noisy results.

Mitigation:

Add filters, sorting, and later support advanced arXiv query syntax.

### Performance

Risk:

Rendering too many nodes can reduce responsiveness.

Mitigation:

Default to 25 results. Allow 50 or 100 only with clear controls.

## 17. Open Questions

- Should MVP be entirely client-side, or should it include a SvelteKit server route from the start?
- Should the first map layout be category/year lanes or force-directed graph?
- Should export support BibTeX in MVP or after MVP?
- Should bookmarks be per query or global?
- Should query history be included in MVP?
- Should the app support advanced arXiv search syntax directly?
- Should the app initially focus on computer science categories or all arXiv categories?

## 18. Release Plan

### Phase 1: Data Foundation

- Implement arXiv query builder.
- Fetch Atom XML.
- Parse entries.
- Normalize paper model.
- Add error handling.
- Add test fixtures for sample arXiv responses.

### Phase 2: Basic Research UI

- Build search input.
- Show results list.
- Add paper detail panel.
- Add loading, empty, and error states.
- Add external links to arXiv and PDF.

### Phase 3: Map MVP

- Add map visualization.
- Group papers by category and year.
- Add node hover and click behavior.
- Synchronize selected paper between map and list.

### Phase 4: Filters And Sorting

- Add category filter.
- Add year filter.
- Add sort control.
- Add clear filters.

### Phase 5: Saved Papers And Export

- Add bookmarks with local storage.
- Add saved papers view.
- Add Markdown export.
- Add JSON export if time allows.

### Phase 6: Polish

- Improve responsive layout.
- Improve empty/error copy.
- Add keyboard accessibility.
- Tune map colors and spacing.
- Validate behavior with real arXiv queries.

## 19. Future Enhancements

### AI-Assisted Features

- Generate short paper summaries.
- Extract methods, datasets, and claims.
- Compare selected papers.
- Generate reading order recommendations.
- Suggest related search queries.

### Semantic Mapping

- Generate embeddings for titles and abstracts.
- Cluster papers by semantic similarity.
- Label clusters automatically.
- Show topic drift over time.

### Citation Enrichment

- Integrate external sources for citation data.
- Show references and citing papers.
- Build true citation graph.
- Highlight influential papers.

### Workspace Features

- User accounts.
- Saved research maps.
- Notes and annotations.
- Shared maps.
- Team comments.

### Import / Export Features

- BibTeX import.
- Zotero export.
- RIS export.
- CSV export.
- Shareable public map links.

## 20. MVP Acceptance Criteria

The MVP is acceptable when:

- A user can search a topic and receive arXiv results.
- Results are shown as both a list and a visual map.
- Selecting a paper from the map or list opens the same detail panel.
- Users can filter results by category and year.
- Users can sort results by newest and oldest.
- Users can bookmark papers.
- Bookmarks persist after refresh.
- Users can export bookmarked or selected papers to Markdown.
- The app handles loading, empty, and error states.
- The UI works on desktop and mobile.
- The app does not claim to provide citation data unless citation data is actually integrated.

## 21. Implementation Notes

### Recommended First Build Order

1. Build arXiv fetch and parser.
2. Build normalized paper model.
3. Build list and detail panel.
4. Add filters and sorting.
5. Add map visualization.
6. Add bookmarks.
7. Add Markdown export.
8. Polish UI states.

### Recommended MVP Defaults

- Default result count: 25.
- Maximum initial result count: 100.
- Default sort: relevance.
- Default grouping: primary category.
- Default persistence: local storage only.

### Product Naming

Working name: Research Map.

Possible future names:

- ArxivMap
- Paper Atlas
- LitMap
- Research Atlas
- PaperScope

Research Map is the clearest working name for now.
