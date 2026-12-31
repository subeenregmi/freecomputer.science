import {
	cellCentre,
	fillCells,
	statusTop,
	write,
	writeStatus,
} from "@/demo/draw.ts";
import { mixed } from "@/demo/maths.ts";
import type { Demo, Surface } from "@/demo/surface.ts";
import {
	createMachine,
	HALT,
	LAST_STEP,
	type Machine,
	STATES,
} from "./busy-beaver.ts";
import { createOverview, type Row } from "./overview.ts";

const ROWS_PER_SECOND = 5;
const FOLLOWED_SPEED = 14;
const CELL_COLUMNS = 3;
const MARGIN_CELLS = 4;
const TAPE_ROW = 3;
const HISTORY_ROW = 7;
const FAINT = 0.1;
const STRONGEST = 0.85;
const STRIP_SETTLES = 2.5;
const MOST_PER_FRAME = 60000;
const REST_SECONDS = 8;

const spoken = (seconds: number) => {
	const units: [number, string][] = [
		[86400 * 365, "years"],
		[86400, "days"],
		[3600, "hours"],
		[60, "minutes"],
	];
	const [size, unit] = units.find(([size]) => seconds >= size * 2) ?? [
		1,
		"seconds",
	];

	return `${Math.ceil(seconds / size)} ${unit}`;
};

const drawRow = (surface: Surface, { shares, head }: Row, row: number) => {
	shares.forEach((share, column) => {
		if (share !== null)
			surface.solid(column, row, "ink", FAINT + share * (STRONGEST - FAINT));
	});
	surface.solid(head, row, "accent", 1);
};

const drawTape = (
	surface: Surface,
	{ tape, head }: Machine,
	windowStart: number,
) => {
	const { cell, columns } = surface;
	const shown = Math.floor(columns / CELL_COLUMNS);

	for (let index = 0; index < shown; index++) {
		const position = windowStart + index;
		const isHead = position === head;
		const symbol = tape[position];
		const left = index * CELL_COLUMNS;
		let colour: "accent" | "ink" = "ink";
		let alpha = symbol ? 0.75 : 0.1;
		if (isHead) [colour, alpha] = ["accent", 1];

		for (const row of [TAPE_ROW, TAPE_ROW + 1]) {
			fillCells(surface, left, row, CELL_COLUMNS - 1, colour, alpha);
		}
		write(
			surface,
			String(symbol),
			(left + 1) * cell.width,
			(TAPE_ROW + 1) * cell.height,
			{
				align: "center",
				isBig: true,
				colour: symbol || isHead ? "deep" : "white",
				alpha: symbol || isHead ? 1 : 0.6,
			},
		);
	}
};

const drawStateLabel = (surface: Surface, label: string, column: number) => {
	const { columns } = surface;
	const left = Math.min(
		Math.max(Math.round(column - label.length / 2 + 0.5), 0),
		columns - label.length,
	);

	fillCells(surface, left, TAPE_ROW - 2, label.length, "accent");
	write(surface, label, ...cellCentre(surface, left, TAPE_ROW - 2), {
		colour: "deep",
	});
};

export const demo = (): Demo => {
	const overview = createOverview();
	let machine = createMachine();
	let owed = 0;
	let halted: number | null = null;
	let sinceRow = 0;
	let windowStart: number | null = null;
	let headColumn = 0;

	const restart = () => {
		machine = createMachine();
		overview.reset();
		halted = null;
		windowStart = null;
	};

	const run = (time: number, speed: number, columns: number, rows: number) => {
		const rowEvery = Math.max(1, Math.round(speed / ROWS_PER_SECOND));

		while (owed >= 1 && halted === null) {
			owed--;
			machine.advance();
			sinceRow++;

			if (sinceRow >= rowEvery) {
				sinceRow = 0;
				const newest = overview.rowOf(machine, columns);
				overview.history = [...overview.history, newest].slice(-rows);
			}
			if (machine.state === HALT) halted = time;
		}
	};

	const followHead = (columns: number) => {
		const shown = Math.floor(columns / CELL_COLUMNS);
		const { head } = machine;
		windowStart ??= head - Math.floor(shown / 2);
		windowStart = Math.min(windowStart, head - MARGIN_CELLS);
		windowStart = Math.max(windowStart, head + MARGIN_CELLS + 1 - shown);
		headColumn = (head - windowStart) * CELL_COLUMNS + 0.5;

		return windowStart;
	};

	const drawStrip = (surface: Surface, elapsed: number) => {
		const now = overview.rowOf(machine, surface.columns);
		const settled = 1 - Math.exp(-elapsed * STRIP_SETTLES);
		headColumn = mixed(headColumn, now.head, settled);
		overview.strip = now.shares.map((share, column) => {
			if (share === null) return null;
			return mixed(overview.strip[column] ?? share, share, settled);
		});

		const strip = { shares: overview.strip, head: Math.round(headColumn) };
		for (const row of [TAPE_ROW, TAPE_ROW + 1]) drawRow(surface, strip, row);
	};

	return {
		draw: (surface, { time, elapsed, value }) => {
			const { cell, columns } = surface;
			const speed = 10 ** Number(value);
			const isFollowed = speed <= FOLLOWED_SPEED;
			owed = Math.min(owed + elapsed * speed, MOST_PER_FRAME);

			const isRested = halted !== null && time - halted > REST_SECONDS;
			if (isRested) restart();

			const historyRows =
				Math.floor(statusTop(surface) / cell.height) - HISTORY_ROW;
			run(time, speed, columns, historyRows);

			const isHalted = halted !== null;
			let label = " too fast to follow ";
			if (isFollowed) label = ` state ${STATES[machine.state]} `;
			if (isHalted) label = " HALT ";

			if (isFollowed || isHalted) {
				drawTape(surface, machine, followHead(columns));
			} else {
				drawStrip(surface, elapsed);
			}

			drawStateLabel(surface, label, headColumn);
			if (!isHalted)
				surface.put(Math.floor(headColumn), TAPE_ROW - 1, "v", "accent", 1);

			write(
				surface,
				"the whole tape over time, newest at the bottom",
				...cellCentre(surface, 0, HISTORY_ROW - 1),
				{ alpha: 0.6 },
			);
			overview.history.forEach((row, index) => {
				drawRow(surface, row, HISTORY_ROW + index);
			});

			const { step, tape } = machine;
			const ones = isHalted ? tape.reduce((sum, symbol) => sum + symbol, 0) : 0;
			writeStatus(
				surface,
				isHalted
					? `It stopped, with ${ones.toLocaleString("en")} ones on the tape.`
					: `Step ${step.toLocaleString("en")} of ${LAST_STEP.toLocaleString("en")}. At this speed it stops in ${spoken((LAST_STEP - step) / speed)}.`,
			);
		},
	};
};
