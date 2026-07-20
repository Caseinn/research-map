<script lang="ts">
	import { onMount } from 'svelte';
	import { parseArxivXml } from '$lib/arxiv';
	import type { Paper, SearchSort } from '$lib/types/paper';

	type Status = 'idle' | 'loading' | 'success' | 'empty' | 'error';

	let query = $state('');
	let maxResults = $state(25);
	let sort = $state<SearchSort>('relevance');
	let status = $state<Status>('idle');
	let errorMessage = $state('');
	let papers = $state<Paper[]>([]);
	let selectedPaperId = $state<string | null>(null);
	let selectedCategory = $state('all');
	let selectedYear = $state('all');
	let localFilter = $state('');
	let bookmarkedIds = $state<string[]>([]);
	let savedPapers = $state<Paper[]>([]);

	let categories = $derived(
		Array.from(
			new Set(
				papers
					.map((paper) => paper.primaryCategory)
					.filter((category): category is string => category !== null)
			)
		).sort()
	);
	let years = $derived(
		Array.from(
			new Set(papers.map((paper) => paper.year).filter((year): year is number => year !== null))
		).sort((a, b) => b - a)
	);
	let filteredPapers = $derived(
		papers.filter((paper) => {
			const matchesCategory =
				selectedCategory === 'all' || paper.primaryCategory === selectedCategory;
			const matchesYear = selectedYear === 'all' || String(paper.year) === selectedYear;
			const term = localFilter.trim().toLowerCase();
			const matchesText =
				!term ||
				paper.title.toLowerCase().includes(term) ||
				paper.summary.toLowerCase().includes(term) ||
				paper.authors.join(' ').toLowerCase().includes(term);

			return matchesCategory && matchesYear && matchesText;
		})
	);
	let selectedPaper = $derived(
		papers.find((paper) => paper.id === selectedPaperId) ?? filteredPapers[0] ?? null
	);
	let bookmarkedPapers = $derived(savedPapers);
	onMount(() => {
		savedPapers = JSON.parse(localStorage.getItem('research-map-saved-papers') ?? '[]');
		bookmarkedIds = savedPapers.map((paper) => paper.id);
	});

	async function searchPapers() {
		const cleanQuery = query
			.trim()
			.replace(/^\*+|\*+$/g, '')
			.replace(/^"+|"+$/g, '')
			.replace(/\s+/g, ' ')
			.trim();

		if (!cleanQuery) return;

		query = cleanQuery;
		status = 'loading';
		errorMessage = '';
		selectedPaperId = null;
		selectedCategory = 'all';
		selectedYear = 'all';
		localFilter = '';

		try {
			const params = new URLSearchParams({
				q: cleanQuery,
				maxResults: String(maxResults),
				sort
			});
			const response = await fetch(`/api/arxiv/search?${params.toString()}`);

			if (!response.ok) {
				const payload = await response.json().catch(() => null);
				throw new Error(payload?.message ?? 'Unable to search arXiv.');
			}

			const xml = await response.text();
			papers = parseArxivXml(xml).map((paper) => ({
				...paper,
				bookmarked: bookmarkedIds.includes(paper.id)
			}));
			status = papers.length ? 'success' : 'empty';
			selectedPaperId = papers[0]?.id ?? null;
		} catch (error) {
			status = 'error';
			errorMessage = error instanceof Error ? error.message : 'Unable to search arXiv.';
		}
	}

	function toggleBookmark(paper: Paper) {
		const isSaved = savedPapers.some((item) => item.id === paper.id);
		savedPapers = isSaved
			? savedPapers.filter((item) => item.id !== paper.id)
			: [{ ...paper, bookmarked: true }, ...savedPapers];
		bookmarkedIds = savedPapers.map((item) => item.id);
		localStorage.setItem('research-map-saved-papers', JSON.stringify(savedPapers));
		papers = papers.map((item) => ({
			...item,
			bookmarked: bookmarkedIds.includes(item.id)
		}));
	}

	function selectSavedPaper(paper: Paper) {
		if (!papers.some((item) => item.id === paper.id)) {
			papers = [{ ...paper, bookmarked: true }, ...papers];
		}
		selectedPaperId = paper.id;
	}

	function clearFilters() {
		selectedCategory = 'all';
		selectedYear = 'all';
		localFilter = '';
	}

	function formatDate(value: string) {
		if (!value) return 'Unknown';
		return new Intl.DateTimeFormat('en', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		}).format(new Date(value));
	}

	function formatStatus(value: Status) {
		const labels: Record<Status, string> = {
			idle: 'Ready',
			loading: 'Loading',
			success: 'Results Loaded',
			empty: 'No Results',
			error: 'Error'
		};

		return labels[value];
	}

	function categoryColor(category: string | null) {
		if (!category) return '#94a3b8';
		if (category.startsWith('cs.')) return '#3b82f6';
		if (category.startsWith('math.')) return '#10b981';
		if (
			category.includes('physics') ||
			category.startsWith('astro') ||
			category.startsWith('hep')
		) {
			return '#f59e0b';
		}
		if (category.startsWith('q-') || category.startsWith('stat.')) return '#8b5cf6';
		return '#06b6d4';
	}
</script>

<svelte:head>
	<title>Research Map | arXiv Paper Explorer</title>
	<meta
		name="description"
		content="Search arXiv papers, filter research results, inspect metadata, and save papers for later review."
	/>
	<meta name="application-name" content="Research Map" />
	<meta name="theme-color" content="#f1f5f9" />
	<meta name="robots" content="index, follow" />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content="Research Map" />
	<meta
		name="twitter:description"
		content="A focused arXiv paper explorer for searching, filtering, inspecting, and saving research papers."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Research Map" />
	<meta property="og:title" content="Research Map | arXiv Paper Explorer" />
	<meta
		property="og:description"
		content="Search arXiv papers, filter research results, inspect metadata, and save papers for later review."
	/>
</svelte:head>

<main class="workspace">
	<header class="topbar">
		<div class="brand">
			<div>
				<strong>Research Map</strong>
				<span>arXiv metadata explorer</span>
			</div>
		</div>

		<form
			class="searchbar"
			onsubmit={(event) => {
				event.preventDefault();
				searchPapers();
			}}
		>
			<label class="sr-only" for="query">Research topic</label>
			<input
				id="query"
				placeholder="Search arXiv topics..."
				bind:value={query}
				autocomplete="off"
			/>
			<select aria-label="Result count" bind:value={maxResults}>
				<option value={10}>10</option>
				<option value={25}>25</option>
				<option value={50}>50</option>
				<option value={100}>100</option>
			</select>
			<select aria-label="Sort papers" bind:value={sort}>
				<option value="relevance">Relevance</option>
				<option value="newest">Newest</option>
				<option value="oldest">Oldest</option>
			</select>
			<button disabled={!query.trim() || status === 'loading'}>
				{status === 'loading' ? 'Querying' : 'Search'}
			</button>
		</form>
	</header>

	<section class="shell">
		<aside class="filter-dock">
			<div class="dock-section">
				<div class="section-head">
					<h2>Filters</h2>
					<button onclick={clearFilters}>Clear</button>
				</div>

				<label>
					<span>Category</span>
					<select bind:value={selectedCategory}>
						<option value="all">All categories</option>
						{#each categories as category (category)}
							<option value={category}>{category}</option>
						{/each}
					</select>
				</label>

				<label>
					<span>Year</span>
					<select bind:value={selectedYear}>
						<option value="all">All years</option>
						{#each years as year (year)}
							<option value={String(year)}>{year}</option>
						{/each}
					</select>
				</label>

				<label>
					<span>Within results</span>
					<input placeholder="Title, author, abstract" bind:value={localFilter} />
				</label>
			</div>

			<div class="dock-section compact">
				<h2>Results</h2>
				<div class="metric">
					<strong>{papers.length}</strong>
					<span>Loaded</span>
				</div>
				<div class="metric">
					<strong>{filteredPapers.length}</strong>
					<span>Visible</span>
				</div>
				<div class="metric">
					<strong>{bookmarkedPapers.length}</strong>
					<span>Saved</span>
				</div>
			</div>

			<div class="dock-section">
				<h2>Saved Papers</h2>
				<div class="saved-list">
					{#if savedPapers.length}
						{#each savedPapers.slice(0, 8) as paper (paper.id)}
							<button
								class:active={selectedPaper?.id === paper.id}
								onclick={() => selectSavedPaper(paper)}
							>
								<code>[{paper.primaryCategory ?? 'arXiv'}]</code>
								<span>{paper.title}</span>
							</button>
						{/each}
					{:else}
						<p>No saved papers yet.</p>
					{/if}
				</div>
			</div>
		</aside>

		<section class="canvas-panel">
			<div class="canvas-head">
				<div>
					<p>{query ? `Query: ${query}` : 'Ready'}</p>
					<h1>Paper Index</h1>
				</div>
				<span>{formatStatus(status)}</span>
			</div>

			<div class="list-view">
				{#if status === 'idle'}
					<div class="canvas-state">
						<strong>Search a topic to load arXiv papers.</strong>
						<span>Results will appear as a filtered academic index.</span>
					</div>
				{:else if status === 'loading'}
					<div class="radar" aria-label="Loading arXiv results">
						<span></span>
						<strong>Querying arXiv API...</strong>
					</div>
				{:else if status === 'error'}
					<div class="canvas-state error">
						<strong>{errorMessage}</strong>
						<button onclick={searchPapers}>Retry</button>
					</div>
				{:else if status === 'empty'}
					<div class="canvas-state">
						<strong>No papers found.</strong>
						<span>Try a broader topic or fewer constraints.</span>
					</div>
				{:else if filteredPapers.length === 0}
					<div class="canvas-state">
						<strong>No visible papers.</strong>
						<span>Clear filters to bring papers back.</span>
					</div>
				{:else}
					{#each filteredPapers as paper (paper.id)}
						<button
							class:selected={selectedPaper?.id === paper.id}
							class="paper-row"
							onclick={() => (selectedPaperId = paper.id)}
						>
							<span>
								<code>[{paper.primaryCategory ?? 'arXiv'}]</code>
								<time>{paper.year ?? 'n/a'}</time>
							</span>
							<strong>{paper.title}</strong>
							<small>{paper.authors.slice(0, 4).join(', ')}</small>
						</button>
					{/each}
				{/if}
			</div>
		</section>

		<aside class="detail-drawer" class:open={Boolean(selectedPaper)}>
			{#if selectedPaper}
				<div class="drawer-actions">
					<code>arXiv:{selectedPaper.arxivId}</code>
					<button onclick={() => toggleBookmark(selectedPaper)}>
						{bookmarkedIds.includes(selectedPaper.id) ? 'Saved' : 'Save'}
					</button>
				</div>

				<div>
					<span class="badge" style={`--badge:${categoryColor(selectedPaper.primaryCategory)}`}>
						{selectedPaper.primaryCategory ?? 'uncategorized'}
					</span>
					<h2>{selectedPaper.title}</h2>
					<p class="authors">{selectedPaper.authors.join(', ') || 'Unknown authors'}</p>
				</div>

				<div class="metadata">
					<div>
						<span>Published</span>
						<time>{formatDate(selectedPaper.published)}</time>
					</div>
					<div>
						<span>Updated</span>
						<time>{formatDate(selectedPaper.updated)}</time>
					</div>
					<div>
						<span>Categories</span>
						<code>{selectedPaper.categories.join(', ') || 'n/a'}</code>
					</div>
				</div>

				<section>
					<h3>Abstract</h3>
					<p class="abstract">{selectedPaper.summary}</p>
				</section>

				{#if selectedPaper.journalRef}
					<section class="notes">
						{#if selectedPaper.journalRef}<p>{selectedPaper.journalRef}</p>{/if}
					</section>
				{/if}

				<div class="link-row">
					<button
						onclick={() => window.open(selectedPaper.abstractUrl, '_blank', 'noopener,noreferrer')}
					>
						Open arXiv
					</button>
					{#if selectedPaper.pdfUrl}
						<button
							onclick={() =>
								window.open(selectedPaper.pdfUrl ?? '', '_blank', 'noopener,noreferrer')}
						>
							PDF
						</button>
					{/if}
				</div>
			{:else}
				<div class="drawer-empty">Select a paper to inspect its metadata.</div>
			{/if}
		</aside>
	</section>
</main>
