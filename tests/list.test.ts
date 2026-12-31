import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, test } from "node:test";
import { readParts, readPeople } from "../app/list.server.ts";

const TEST_LIST = `
- part: Foundations
  about: Ideas.
  topics:
    - name: graph theory
      about: Dots and lines.
      also: networks
      ideas:
        - name: Edges
          text: A line between two dots.
      picks:
        - Bridges
      companions:
        - label: Read next
          title: Trees
      entries:
        - title: Bridges
          url: https://example.com/bridges
          by: Ada Lovelace and friends
          kind: article
          note: A walk over seven bridges.
        - title: Trees
          url: https://example.com/trees
          by: Someone else
          kind: book
          note: Graphs without a loop.
`;

const TEST_PEOPLE = `
- name: Ada Lovelace
- name: Alan Turing
`;

const saveTestFiles = (list: string, people = TEST_PEOPLE) => {
	writeFileSync("list.yaml", list);
	writeFileSync("people.yaml", people);
};

beforeEach(() => {
	process.chdir(mkdtempSync(join(tmpdir(), "list-")));
	mkdirSync("app/topics/graph-theory", { recursive: true });
	for (const file of ["program.ts", "backdrop.ts", "demo.ts"]) {
		writeFileSync(join("app/topics/graph-theory", file), "");
	}
});

test("a list becomes topics with picks, companions and linked authors", () => {
	saveTestFiles(TEST_LIST);

	const [{ topics }] = readParts();

	const [{ slug, picks, companions, entries }] = topics;
	assert.equal(slug, "graph-theory");
	assert.deepEqual(
		picks.map(({ title }) => title),
		["Bridges"],
	);
	assert.deepEqual(
		companions.map(({ label, entry }) => [label, entry.title]),
		[["Read next", "Trees"]],
	);
	assert.deepEqual(
		entries.map(({ by }) => by),
		[
			[
				{ text: "Ada Lovelace", person: "ada-lovelace" },
				{ text: " and friends" },
			],
			[{ text: "Someone else" }],
		],
	);
});

const mistakes = [
	{
		mistake: "a missing field",
		write: "          note: Graphs without a loop.\n",
		instead: "",
		message:
			'list.yaml: entry "Trees" in topic "graph theory" has no "note". Add it.',
	},
	{
		mistake: "an unknown kind",
		write: "kind: book",
		instead: "kind: app",
		message:
			'list.yaml: "kind" of entry "Trees" in topic "graph theory" is "app", but it must be one of: article, blog, book, course, exercises, paper, reference, tool, video.',
	},
	{
		mistake: "a misspelled field",
		write: "note: Graphs",
		instead: "notes: Graphs",
		message:
			'list.yaml: entry "Trees" in topic "graph theory" has an unknown field "notes". Remove it or check the spelling.',
	},
	{
		mistake: "a link that is not a web address",
		write: "url: https://example.com/trees",
		instead: "url: javascript:alert(1)",
		message:
			'list.yaml: "url" of entry "Trees" in topic "graph theory" is "javascript:alert(1)", but it must be a full web address, such as https://example.com.',
	},
	{
		mistake: "a link that is on the list already",
		write: "url: https://example.com/trees",
		instead: "url: https://example.com/bridges",
		message:
			'list.yaml: entry "Trees" in topic "graph theory" has the same url as entry "Bridges" in topic "graph theory". Delete one of them.',
	},
	{
		mistake: "a pick that is not an entry",
		write: "        - Bridges\n",
		instead: "        - Tunnels\n",
		message:
			'list.yaml: topic "graph theory" has the pick "Tunnels", which is not one of its entries. Copy the title exactly, or remove the pick.',
	},
	{
		mistake: "a companion that is not an entry",
		write: "title: Trees\n      entries:",
		instead: "title: Tunnels\n      entries:",
		message:
			'list.yaml: topic "graph theory" has the companion "Tunnels", which is not one of its entries. Copy the title exactly, or remove the companion.',
	},
	{
		mistake: "a topic without its files",
		write: "name: graph theory",
		instead: "name: knots",
		message:
			'list.yaml: topic "knots" has no app/topics/knots/program.ts. Copy that file from another topic and change it.',
	},
];

for (const { mistake, write, instead, message } of mistakes) {
	test(`${mistake} is explained`, () => {
		saveTestFiles(TEST_LIST.replace(write, instead));

		assert.throws(readParts, { message });
	});
}

test("a person who is listed twice is explained", () => {
	saveTestFiles(TEST_LIST, `${TEST_PEOPLE}- name: ada lovelace\n`);

	assert.throws(readPeople, {
		message:
			'people.yaml: "ada lovelace" is listed twice. Merge the two into one.',
	});
});
