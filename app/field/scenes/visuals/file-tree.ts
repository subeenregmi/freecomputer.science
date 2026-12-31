import type { Visual } from "../pen.ts";

const FOLDERS_PER_SECOND = 1.1;

const FOLDERS: [string, string][] = [
	["/", "everything"],
	["|- bin", "commands"],
	["|- etc", "settings"],
	["|- home", "people"],
	["|- proc", "running"],
	["|- usr", "programs"],
	["`- var", "logs, data"],
];

export const visual: Visual = ({ wide, block, say }, time) => {
	const now = Math.floor(time * FOLDERS_PER_SECOND) % FOLDERS.length;

	FOLDERS.forEach(([name, meaning], row) => {
		const isNow = row === now;
		if (isNow) block(0, row * 3, wide, 2, "type", 0.28);
		say(1, row * 3, name, isNow ? "string" : "type");
		say(22, row * 3, meaning, isNow ? "plain" : "comment");
	});
};
