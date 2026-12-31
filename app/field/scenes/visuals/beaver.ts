import type { Visual } from "../pen.ts";

const STEPS_PER_SECOND = 9;
const HALTED_PAUSE_STEPS = 30;
const CELL_WIDE = 2;

const beaverRows = (() => {
	const rules: Record<string, [number, number, string]> = {
		A0: [1, 1, "B"],
		A1: [1, -1, "B"],
		B0: [1, -1, "A"],
		B1: [0, -1, "C"],
		C0: [1, 1, "H"],
		C1: [1, -1, "D"],
		D0: [1, 1, "D"],
		D1: [0, 1, "A"],
	};

	const tape = new Array<number>(17).fill(0);
	let head = 11;
	let state = "A";
	const rows = [{ tape: [...tape], head }];

	while (state !== "H") {
		const [symbol, move, next] = rules[`${state}${tape[head] ?? 0}`];
		tape[head] = symbol;
		head += move;
		state = next;
		rows.push({ tape: [...tape], head });
	}

	return rows;
})();

export const visual: Visual = ({ wide, tall, block, say }, time) => {
	const step = Math.min(
		Math.floor(
			(time * STEPS_PER_SECOND) % (beaverRows.length + HALTED_PAUSE_STEPS),
		),
		beaverRows.length - 1,
	);
	const shown = beaverRows.slice(Math.max(step - tall + 1, 0), step + 1);

	shown.forEach(({ tape, head }, row) => {
		tape.forEach((symbol, cell) => {
			if (symbol) block(cell * CELL_WIDE, row, CELL_WIDE, 1, "type", 0.75);
		});
		block(head * CELL_WIDE, row, CELL_WIDE, 1, "string");
	});

	const left = Math.min(39, wide - 22);
	const isDone = step === beaverRows.length - 1;
	say(left, 1, "4 states", "plain");
	say(left, 5, `step ${step}`, "string");
	say(
		left,
		9,
		isDone ? "it stops" : "running",
		isDone ? "function" : "comment",
	);
};
