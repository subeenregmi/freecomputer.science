import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const TREE = [
	{ text: "+", value: "7", x: 0.5, y: 0, parent: -1, done: 4 },
	{ text: "1", value: "1", x: 0.24, y: 1, parent: 0, done: 0 },
	{ text: "*", value: "6", x: 0.74, y: 1, parent: 0, done: 3 },
	{ text: "2", value: "2", x: 0.58, y: 2, parent: 2, done: 1 },
	{ text: "3", value: "3", x: 0.9, y: 2, parent: 2, done: 2 },
];
const STEPS_PER_SECOND = 1.1;
const STEP_COUNT = 8;
const ANSWER_STEP = 5;

export const visual: Visual = (
	{ wide, tall, line, block, sayMiddle, code },
	time,
) => {
	const step = Math.floor(time * STEPS_PER_SECOND) % STEP_COUNT;
	const gap = Math.floor((tall - 7) / 2);
	const rowOf = (level: number) => 4 + level * gap;

	code(0, 0, "print 1 + 2 * 3;");
	for (const { x, y, parent, done } of TREE) {
		if (parent < 0) continue;

		const from = TREE[parent];
		line(
			from.x * wide,
			rowOf(from.y) + 2,
			x * wide,
			rowOf(y) - 1,
			step > done ? "function" : "comment",
		);
	}
	for (const { text, value, x, y, done } of TREE) {
		const isNow = step === done;
		const isDone = step >= done;
		const restingColour = isDone ? "function" : "keyword";
		const colour: CodeColour = isNow ? "string" : restingColour;

		block(x * wide - 4, rowOf(y), 8, 2, colour, isNow ? 0.6 : 0.3);
		sayMiddle(x * wide, rowOf(y), isDone ? value : text, colour);
	}
	if (step >= ANSWER_STEP) code(wide - 14, 0, "// 7");
};
