import {
	cellCentre,
	printable,
	statusTop,
	write,
	writeStatus,
} from "@/demo/draw.ts";
import type { Demo, Surface } from "@/demo/surface.ts";
import { LONGEST_MESSAGE, ROUNDS, statesOf, WORDS } from "./sha256.ts";

const ROWS_PER_SECOND = 7;
const REST_SECONDS = 5;
const TOP_ROW = 4;
const DIGITS = 8;
const LABEL_COLUMNS = 4;
const CHANGED_COLUMN = 11;
const WIDEST_GAP = 4;

const bitsSet = (word: number) => word.toString(2).replaceAll("0", "").length;

const hexOf = (word: number) => word.toString(16).padStart(DIGITS, "0");

const writeMessages = (surface: Surface, message: string, changed: string) => {
	write(
		surface,
		`message A: ${printable(message)}`,
		...cellCentre(surface, 0, 0),
	);
	write(
		surface,
		`message B: ${printable(changed)}`,
		...cellCentre(surface, 0, 1),
	);
	surface.solid(CHANGED_COLUMN, 1, "accent", 1);
	write(
		surface,
		printable(changed).slice(0, 1),
		...cellCentre(surface, CHANGED_COLUMN, 1),
		{ colour: "deep" },
	);
	write(surface, "round", ...cellCentre(surface, 0, 3), { alpha: 0.6 });
};

const wordsPerLine = ({ columns }: Surface) =>
	columns >= LABEL_COLUMNS + WORDS * (DIGITS + 1) ? WORDS : WORDS / 2;

const drawState = (
	surface: Surface,
	state: number[],
	changedState: number[],
	row: number,
) => {
	const across = wordsPerLine(surface);
	const gap = Math.min(
		Math.floor((surface.columns - LABEL_COLUMNS) / across) - DIGITS,
		WIDEST_GAP,
	);

	for (let word = 0; word < WORDS; word++) {
		const others = hexOf(changedState[word]);
		const left = LABEL_COLUMNS + (word % across) * (DIGITS + gap);
		const line = row + Math.floor(word / across);

		[...hexOf(state[word])].forEach((digit, index) => {
			const column = left + index;
			const isDifferent = digit !== others[index];
			if (isDifferent) surface.solid(column, line, "accent", 1);
			surface.put(
				column,
				line,
				digit,
				isDifferent ? "deep" : "ink",
				isDifferent ? 1 : 0.55,
			);
		});
	}
};

export const demo = (): Demo => {
	let message: string | null = null;
	let changed = "";
	let states: number[][] = [];
	let changedStates: number[][] = [];
	let started = 0;
	let rowsShown = 0;

	const compute = (text: string) => {
		message = text;
		const bytes = new TextEncoder()
			.encode(text || " ")
			.slice(0, LONGEST_MESSAGE);
		const flipped = bytes.slice();
		flipped[0] ^= 1;

		changed = new TextDecoder().decode(flipped);
		states = statesOf(bytes);
		changedStates = statesOf(flipped);
	};

	return {
		secondsToFinish: () => rowsShown / ROWS_PER_SECOND + 0.5,
		draw: (surface, { time, value }) => {
			const { cell } = surface;
			if (value !== message) {
				compute(value);
				started = time;
			}

			const linesPerRound = WORDS / wordsPerLine(surface);
			const freeLines =
				Math.floor(statusTop(surface) / cell.height) - TOP_ROW - 1;
			const room = Math.floor(freeLines / linesPerRound);
			rowsShown = room;
			const isOver = time - started > room / ROWS_PER_SECOND + REST_SECONDS;
			if (isOver) started = time;

			writeMessages(surface, value, changed);
			const shown = Math.min(
				Math.floor((time - started) * ROWS_PER_SECOND) + 1,
				room,
			);
			let latest = 1;
			for (let line = 0; line < shown; line++) {
				const isLast = line === room - 1;
				const round = isLast ? ROUNDS : line + 1;
				const row = TOP_ROW + line * linesPerRound;
				latest = round;

				write(
					surface,
					String(round).padStart(2),
					...cellCentre(surface, 0, row),
					{ alpha: 0.6 },
				);
				drawState(surface, states[round], changedStates[round], row);
			}

			const different = states[latest].reduce(
				(sum, word, index) =>
					sum + bitsSet((word ^ changedStates[latest][index]) >>> 0),
				0,
			);
			writeStatus(
				surface,
				`One bit is different in the message. After round ${latest}, ${different} of 256 bits are.`,
			);
		},
	};
};
