import type { Visual } from "../pen.ts";

const VIM: {
	keys: string;
	meaning: string;
	lines: string[];
	at: [number, number];
}[] = [
	{
		keys: "j",
		meaning: "down",
		lines: ["roses are red", "roses are blue", "oops", "vim is hard"],
		at: [0, 1],
	},
	{
		keys: "j",
		meaning: "down",
		lines: ["roses are red", "roses are blue", "oops", "vim is hard"],
		at: [0, 2],
	},
	{
		keys: "dd",
		meaning: "delete the line",
		lines: ["roses are red", "roses are blue", "vim is hard"],
		at: [0, 2],
	},
	{
		keys: "k",
		meaning: "up",
		lines: ["roses are red", "roses are blue", "vim is hard"],
		at: [0, 1],
	},
	{
		keys: "ciw",
		meaning: "change the word",
		lines: ["roses are red", "violets are blue", "vim is hard"],
		at: [6, 1],
	},
	{
		keys: "G$",
		meaning: "to the end",
		lines: ["roses are red", "violets are blue", "vim is hard"],
		at: [10, 2],
	},
	{
		keys: "ciw",
		meaning: "change the word",
		lines: ["roses are red", "violets are blue", "vim is fun"],
		at: [9, 2],
	},
	{
		keys: ":wq",
		meaning: "save and leave",
		lines: ["roses are red", "violets are blue", "vim is fun"],
		at: [9, 2],
	},
];

const SECONDS_PER_KEY = 1.4;

export const visual: Visual = ({ tall, wide, say, block }, time) => {
	const { keys, meaning, lines, at } =
		VIM[Math.floor(time / SECONDS_PER_KEY) % VIM.length];

	lines.forEach((line, row) => {
		say(0, row * 3, String(row + 1), "comment");
		const [column, cursorRow] = at;
		if (row === cursorRow) {
			block(5, row * 3, wide - 5, 2, "comment", 0.2);
			block(5 + column * 2, row * 3, 2, 2, "string", 0.6);
		}
		say(5, row * 3, line, "plain");
	});

	const row = Math.min(tall - 3, 16);
	block(0, row, keys.length * 2 + 4, 3, "string", 0.35);
	say(2, row + 0.5, keys, "string");
	say(keys.length * 2 + 8, row + 0.5, meaning, "plain");
};
