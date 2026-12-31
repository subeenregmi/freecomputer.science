import type { Kind, ListedEntry } from "@/list.server.ts";
import { KIND_TEXT } from "../../list/kinds.ts";

const WHOLE_WORD = 3;
const WORD_START = 2;
const LOOSE_MATCH = 1;
const WHOLE_TITLE_BONUS = 100;
const PHRASE_IN_TITLE_BONUS = 50;
const SHORTEST_INSIDE = 3;
const SHORTEST_TYPO = 5;
const LONGEST_SMALL_WORD = 3;

const KIND_NAMES = Object.entries(KIND_TEXT)
	.flatMap(([kind, { plural }]) => [
		{ kind, name: kind },
		{ kind, name: plural },
	])
	.concat({ kind: "video", name: "videos" })
	.sort((one, other) => other.name.length - one.name.length);

const wordsOf = (text: string): string[] =>
	text
		.toLowerCase()
		.replace(/\ba[\s-]star\b/g, "a*")
		.match(/[\p{L}\p{N}+#]+\*?/gu) ?? [];

const phraseOf = (text: string) => wordsOf(text).join(" ");

const hasPhrase = (text: string, phrase: string) =>
	` ${text} `.includes(` ${phrase} `);

const initialsOf = (title: string) =>
	wordsOf(title)
		.filter((word) => word.length > LONGEST_SMALL_WORD)
		.map(([initial]) => initial)
		.join("");

const isOneTypoAway = (typed: string, word: string) => {
	let same = 0;
	while (same < typed.length && typed[same] === word[same]) same++;
	const typedRest = typed.slice(same);
	const rest = word.slice(same);

	const isSwapped =
		typedRest[0] === rest[1] &&
		typedRest[1] === rest[0] &&
		typedRest.slice(2) === rest.slice(2);
	const isWrong = typedRest.slice(1) === rest.slice(1);
	const isExtra = typedRest.slice(1) === rest;
	const isMissing = typedRest === rest.slice(1);
	return isSwapped || isWrong || isExtra || isMissing;
};

const strengthOf = (word: string, text: string) => {
	const candidates = wordsOf(text);
	if (candidates.includes(word)) return WHOLE_WORD;
	if (word.length === 1) return 0;
	if (candidates.some((candidate) => candidate.startsWith(word)))
		return WORD_START;

	const isInside =
		word.length >= SHORTEST_INSIDE && text.toLowerCase().includes(word);
	const isTypo =
		word.length >= SHORTEST_TYPO &&
		candidates.some((candidate) => isOneTypoAway(word, candidate));
	return isInside || isTypo ? LOOSE_MATCH : 0;
};

const relevanceOf = (entry: ListedEntry, query: string) => {
	const { title, kind, by, note, topic } = entry;
	const fields: [string, number][] = [
		[title, 12],
		[initialsOf(title), 12],
		[topic.name, 6],
		[kind, 5],
		[by.map(({ text }) => text).join(" "), 4],
		[note, 3],
		[topic.about, 2],
		[topic.also, 1],
	];
	const scores = wordsOf(query).map((word) =>
		Math.max(
			...fields.map(([text, weight]) => strengthOf(word, text) * weight),
		),
	);
	if (scores.length === 0 || scores.includes(0)) return 0;

	const score = scores.reduce((sum, wordScore) => sum + wordScore, 0);
	if (phraseOf(title) === phraseOf(query)) return score + WHOLE_TITLE_BONUS;
	if (hasPhrase(phraseOf(title), phraseOf(query)))
		return score + PHRASE_IN_TITLE_BONUS;
	return score;
};

const ranked = (entries: ListedEntry[], query: string) =>
	entries
		.map((entry) => ({ entry, relevance: relevanceOf(entry, query) }))
		.filter(({ relevance }) => relevance > 0)
		.sort((one, other) => other.relevance - one.relevance)
		.map(({ entry }) => entry);

export const resultsFor = (entries: ListedEntry[], query: string) => {
	const phrase = phraseOf(query);
	const matches = ranked(entries, query);
	const named = KIND_NAMES.find(({ name }) => hasPhrase(phrase, name));
	if (!named) return { kind: null, best: matches, others: [] };

	const kind = named.kind as Kind;
	const otherWords = ` ${phrase} `.replace(` ${named.name} `, " ").trim();
	const ofKind = entries.filter((entry) => entry.kind === kind);
	const best = otherWords === "" ? ofKind : ranked(ofKind, otherWords);
	const others = matches.filter((entry) => !best.includes(entry));

	return { kind, best, others };
};

export const isNameMatch = (name: string, query: string) =>
	wordsOf(query).length > 0 &&
	wordsOf(query).every((word) => strengthOf(word, name) >= WORD_START);
