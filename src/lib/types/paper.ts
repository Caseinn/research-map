export type Paper = {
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
	journalRef: string | null;
	bookmarked: boolean;
};

export type SearchSort = 'relevance' | 'newest' | 'oldest';
