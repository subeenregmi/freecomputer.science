import type { Visual } from "../pen.ts";

const ROWS_PER_SECOND = 1.7;
const DONE_PAUSE_ROWS = 6;
const WANTED_YEAR = 2023;

const ROWS: [string, number][] = [
	["Alien", 1979],
	["Past Lives", 2023],
	["Heat", 1995],
	["Barbie", 2023],
	["Up", 2009],
	["Oppenheimer", 2023],
];

export const visual: Visual = ({ wide, block, say, code }, time) => {
	const step =
		Math.floor(time * ROWS_PER_SECOND) % (ROWS.length + DONE_PAUSE_ROWS);

	code(0, 0, "WHERE year = 2023");
	ROWS.forEach(([title, year], row) => {
		const top = 3 + row * 3;
		const isMatch = year === WANTED_YEAR;
		const isRead = row <= step;
		const isRejected = isRead && !isMatch;

		if (row === step) block(0, top, wide, 2, "string", 0.3);
		else if (isRead && isMatch) block(0, top, wide, 2, "function", 0.28);

		const readColour = isMatch ? "function" : "comment";
		const colour = isRead ? readColour : "plain";
		const tone = isRejected ? 0.5 : 1;
		say(1, top, title, colour, tone);
		say(wide - 10, top, String(year), isRead ? colour : "number", tone);
	});
};
