import type { Visual } from "../pen.ts";

const STEPS_PER_SECOND = 1.5;
const DONE_PAUSE_STEPS = 6;

const RECURSION_LINES = [
	"(fact 5)",
	"(* 5 (fact 4))",
	"(* 5 (* 4 (fact 3)))",
	"(* 5 (* 4 (* 3 (fact 2))))",
	"(* 5 (* 4 (* 3 2)))",
	"(* 5 (* 4 6))",
	"(* 5 24)",
	"120",
];

export const visual: Visual = ({ code, block, tall }, time) => {
	const step =
		Math.floor(time * STEPS_PER_SECOND) %
		(RECURSION_LINES.length + DONE_PAUSE_STEPS);
	const top = Math.max(
		Math.floor((tall - RECURSION_LINES.length * 2) / 4) * 2,
		0,
	);

	RECURSION_LINES.slice(0, step + 1).forEach((line, index) => {
		const isAnswer = index === RECURSION_LINES.length - 1;
		if (isAnswer) block(0, top + index * 2, 8, 2, "string", 0.35);

		const isLit = index === step || step >= RECURSION_LINES.length;
		code(0, top + index * 2, line, isLit ? 1 : 0.6);
	});
};
