import type { Kind, ListedEntry } from "@/list.server.ts";

type KindText = { plural: string; label: string; about: string };

export const KIND_TEXT: Record<Kind, KindText> = {
	book: {
		plural: "books",
		label: "Book, free to read online",
		about: "A whole subject, start to finish. For when you have a few weeks.",
	},
	article: {
		plural: "articles",
		label: "Article",
		about: "One idea, explained well. For when you have twenty minutes.",
	},
	course: {
		plural: "courses",
		label: "Course, with lessons and assignments",
		about:
			"A teacher, a schedule and homework. From real universities and teams.",
	},
	blog: {
		plural: "blogs",
		label: "Blog, with many posts",
		about: "People who keep writing about what they find. Good to follow.",
	},
	reference: {
		plural: "references",
		label: "Reference, to look things up",
		about:
			"Not for reading from start to end. Open it when you need one answer.",
	},
	tool: {
		plural: "tools",
		label: "Tool that runs in your browser",
		about: "Something to open and play with. Nothing to install.",
	},
	exercises: {
		plural: "sets of exercises",
		label: "Exercises to solve yourself",
		about: "Problems, not explanations. You learn by getting stuck.",
	},
	paper: {
		plural: "papers",
		label: "Paper",
		about: "The original research, in the authors' own words.",
	},
	video: {
		plural: "video series",
		label: "Video series",
		about: "Watch someone build the thing, and pause when you need to.",
	},
};

export const groupedByKind = (entries: ListedEntry[]) => {
	const groups = Object.groupBy(entries, ({ kind }) => kind);

	return (Object.entries(groups) as [Kind, ListedEntry[]][]).sort(
		([, first], [, second]) => second.length - first.length,
	);
};
