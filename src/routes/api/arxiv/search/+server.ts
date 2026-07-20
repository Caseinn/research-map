import { fetchArxivXml } from '$lib/arxiv';
import type { SearchSort } from '$lib/types/paper';
import { json, text } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const query = url.searchParams.get('q')?.trim() ?? '';
	const maxResults = Number(url.searchParams.get('maxResults') ?? '25');
	const sort = (url.searchParams.get('sort') ?? 'relevance') as SearchSort;

	if (!query) {
		return json({ message: 'Query is required.' }, { status: 400 });
	}

	try {
		const xml = await fetchArxivXml(query, clamp(maxResults, 1, 100), sort);

		return text(xml, {
			headers: {
				'content-type': 'application/atom+xml; charset=utf-8'
			}
		});
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Unable to search arXiv.';
		return json({ message }, { status: 502 });
	}
};

function clamp(value: number, min: number, max: number) {
	if (Number.isNaN(value)) return min;
	return Math.min(Math.max(value, min), max);
}
