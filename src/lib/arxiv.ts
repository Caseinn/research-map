import type { Paper, SearchSort } from '$lib/types/paper';

const ARXIV_API_URL = 'https://export.arxiv.org/api/query';

type RawPaper = Omit<Paper, 'bookmarked'>;

export function buildArxivUrl(query: string, maxResults = 25, sort: SearchSort = 'relevance') {
	const cleanQuery = normalizeQuery(query);
	const params = new URLSearchParams({
		search_query: buildSearchQuery(cleanQuery),
		start: '0',
		max_results: String(maxResults)
	});

	if (sort === 'newest') {
		params.set('sortBy', 'submittedDate');
		params.set('sortOrder', 'descending');
	}

	if (sort === 'oldest') {
		params.set('sortBy', 'submittedDate');
		params.set('sortOrder', 'ascending');
	}

	return `${ARXIV_API_URL}?${params.toString()}`;
}

export async function fetchArxivXml(query: string, maxResults: number, sort: SearchSort) {
	const cleanQuery = normalizeQuery(query);

	if (!cleanQuery) {
		throw new Error('Search query is required.');
	}

	const response = await fetch(buildArxivUrl(cleanQuery, maxResults, sort), {
		headers: {
			Accept: 'application/atom+xml, application/xml, text/xml'
		}
	});

	if (!response.ok) {
		throw new Error(`arXiv returned ${response.status}`);
	}

	return response.text();
}

function normalizeQuery(query: string) {
	return query
		.trim()
		.replace(/^\*+|\*+$/g, '')
		.replace(/^"+|"+$/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

function buildSearchQuery(query: string) {
	const escapedQuery = query.replace(/"/g, '');
	const terms = escapedQuery
		.split(' ')
		.map((term) => term.replace(/[()]/g, '').trim())
		.filter(Boolean);

	if (terms.length <= 1) {
		return `all:${escapedQuery}`;
	}

	return terms.map((term) => `all:${term}`).join(' AND ');
}

export function parseArxivXml(xml: string): RawPaper[] {
	const parser = new DOMParser();
	const document = parser.parseFromString(xml, 'application/xml');

	if (document.querySelector('parsererror')) {
		throw new Error('Unable to parse arXiv response.');
	}

	return Array.from(document.getElementsByTagName('entry')).map((entry) => {
		const id = text(entry, 'id');
		const title = cleanWhitespace(text(entry, 'title'));
		const summary = cleanWhitespace(text(entry, 'summary'));
		const published = text(entry, 'published');
		const updated = text(entry, 'updated');
		const authors = Array.from(entry.getElementsByTagName('author'))
			.map((author) => cleanWhitespace(text(author, 'name')))
			.filter(Boolean);
		const links = Array.from(entry.getElementsByTagName('link'));
		const pdfUrl =
			links.find((link) => link.getAttribute('title') === 'pdf')?.getAttribute('href') ?? null;
		const abstractUrl =
			links.find((link) => link.getAttribute('rel') === 'alternate')?.getAttribute('href') ?? id;
		const primaryCategory =
			entry.getElementsByTagName('arxiv:primary_category')[0]?.getAttribute('term') ??
			entry.getElementsByTagName('primary_category')[0]?.getAttribute('term') ??
			null;
		const categories = Array.from(entry.getElementsByTagName('category'))
			.map((category) => category.getAttribute('term'))
			.filter((category): category is string => Boolean(category));

		return {
			id,
			arxivId: extractArxivId(abstractUrl || id),
			title,
			summary,
			authors,
			published,
			updated,
			year: published ? new Date(published).getFullYear() : null,
			primaryCategory,
			categories,
			abstractUrl,
			pdfUrl,
			journalRef: text(entry, 'journal_ref') || null
		};
	});
}

function text(parent: Element, selector: string) {
	return parent.querySelector(selector)?.textContent?.trim() ?? '';
}

function cleanWhitespace(value: string) {
	return value.replace(/\s+/g, ' ').trim();
}

function extractArxivId(url: string) {
	const match = url.match(/\/abs\/([^/?#]+)/);
	return match?.[1] ?? url;
}
