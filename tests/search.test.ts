import assert from "node:assert/strict";
import { test } from "node:test";
import type { ListedEntry } from "../app/list.server.ts";
import { resultsFor } from "../app/site/search/find.ts";

const testEntry = (title: string, changes: Partial<ListedEntry> = {}) => ({
	title,
	note: "A good read.",
	url: "https://example.com",
	kind: "book" as const,
	by: [{ text: "Remzi Arpaci-Dusseau" }],
	topic: {
		name: "systems",
		slug: "systems",
		about: "What programs stand on.",
		also: "os, linux",
	},
	...changes,
});

const book = testEntry("Operating Easy Pieces");
const guide = testEntry("Introduction to A*", { kind: "article" });

const titlesFor = (entries: ListedEntry[], query: string) => {
	const { best, others } = resultsFor(entries, query);
	return {
		best: best.map(({ title }) => title),
		others: others.map(({ title }) => title),
	};
};

const searches = [
	["the start of a word in the title", "op"],
	["another name for the topic, and a kind", "os book"],
	["the initials of the title", "oep"],
	["the author", "remzi"],
	["a word with two letters swapped", "peices"],
	["a word with a letter missing", "pices"],
	["a word with a letter too many", "piecces"],
	["a word with a wrong letter", "piezes"],
];

for (const [kind, query] of searches) {
	test(`${kind} finds an entry`, () => {
		assert.deepEqual(titlesFor([book], query).best, ["Operating Easy Pieces"]);
	});
}

test("an entry has to match every word", () => {
	assert.deepEqual(titlesFor([book], "easy cooking").best, []);
});

test("A* is found by its three spellings, and not by the word a", () => {
	for (const query of ["a*", "A star", "a-star"]) {
		assert.deepEqual(titlesFor([book, guide], query).best, [
			"Introduction to A*",
		]);
	}
});

test("a kind lists all of its entries, and then what only mentions it", () => {
	const mention = testEntry("Shelves", {
		kind: "article",
		note: "Where to keep books.",
	});

	assert.deepEqual(titlesFor([mention, book, guide], "books"), {
		best: ["Operating Easy Pieces"],
		others: ["Shelves"],
	});
});

test("a whole title comes first, then a phrase in a title, then a note", () => {
	const note = testEntry("Nix Pills", { note: "Read Easy Pieces first." });
	const longer = testEntry("Pieces of Easy Code");
	const whole = testEntry("Easy Pieces");

	assert.deepEqual(titlesFor([note, longer, book, whole], "easy pieces").best, [
		"Easy Pieces",
		"Operating Easy Pieces",
		"Pieces of Easy Code",
		"Nix Pills",
	]);
});

test("a note about beginners comes before a topic for beginners", () => {
	const topic = { ...book.topic, also: "coding, beginner" };
	const advanced = testEntry("Advanced Types", { topic });
	const first = testEntry("First Steps", { note: "For a beginner." });

	assert.deepEqual(titlesFor([advanced, first], "beginner").best, [
		"First Steps",
		"Advanced Types",
	]);
});
