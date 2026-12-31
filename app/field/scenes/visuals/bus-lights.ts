import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const STEPS_PER_SECOND = 0.7;
const STEP_COUNT = 6;
const BIT_COUNT = 8;

const REGISTERS: [string, CodeColour, number[]][] = [
	["PC ", "keyword", [0, 1, 2, 3, 3, 3]],
	["A  ", "string", [0, 28, 42, 42, 42, 42]],
	["B  ", "type", [0, 0, 14, 14, 14, 14]],
	["OUT", "function", [0, 0, 0, 42, 42, 42]],
];

export const visual: Visual = ({ wide, block, say }, time) => {
	const step = Math.floor(time * STEPS_PER_SECOND) % STEP_COUNT;
	const each = Math.max(Math.floor((wide - 18) / 8), 3);

	REGISTERS.forEach(([name, colour, values], row) => {
		const value = values[step];
		const top = row * 5;
		say(0, top, name, "plain");
		for (let bit = 0; bit < BIT_COUNT; bit++) {
			const isLit = (value >> (BIT_COUNT - 1 - bit)) & 1;
			block(
				8 + bit * each,
				top,
				each - 1,
				3,
				isLit ? colour : "comment",
				isLit ? 1 : 0.22,
			);
		}
		say(10 + each * BIT_COUNT, top, String(value).padStart(2), colour);
	});
};
