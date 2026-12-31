import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const ROWS: [string, CodeColour][] = [
	["buffer", "type"],
	["buffer", "type"],
	["saved rbp", "string"],
	["return to", "function"],
];
const CELLS_PER_ROW = 8;
const BUFFER_ROWS = 2;
const CELL_COUNT = CELLS_PER_ROW * ROWS.length;
const LETTERS_PER_SECOND = 9;
const DONE_PAUSE_LETTERS = 16;

export const visual: Visual = ({ wide, tall, block, say, frame }, time) => {
	const written = Math.floor(
		(time * LETTERS_PER_SECOND) % (CELL_COUNT + DONE_PAUSE_LETTERS),
	);
	const each = Math.floor((wide - 26) / CELLS_PER_ROW);
	const isOwned = written >= CELL_COUNT;

	ROWS.forEach(([name, colour], row) => {
		const top = row * 4;

		say(0, top + 1, name, colour);
		frame(21, top, each * CELLS_PER_ROW + 3, 4, colour, 0.5);
		for (let cell = 0; cell < CELLS_PER_ROW; cell++) {
			const isFilled = row * CELLS_PER_ROW + cell < written;
			const isOver = isFilled && row >= BUFFER_ROWS;
			const safeColour = isFilled ? "parameter" : colour;

			block(
				23 + cell * each,
				top + 1,
				each - 1,
				2,
				isOver ? "keyword" : safeColour,
				isFilled ? 0.9 : 0.15,
			);
		}
	});

	say(
		0,
		Math.min(tall - 2, 18),
		isOwned
			? "it returns to win()"
			: `${Math.min(written, CELL_COUNT)} letters into 16`,
		isOwned ? "keyword" : "comment",
	);
};
