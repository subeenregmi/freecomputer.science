import type { CodeColour } from "@/code/highlight.ts";
import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const AGENT: [string, string, CodeColour][] = [
	["think", "do I need a coat?", "type"],
	["act", 'weather("Paris")', "string"],
	["look", "3 C, and snow", "function"],
	["think", "I can answer now", "type"],
	["say", "Yes. Take a coat.", "keyword"],
];

const PHASES: [string, CodeColour][] = [
	["think", "type"],
	["act", "string"],
	["look", "function"],
];
const SECONDS_PER_STEP = 1.7;

export const visual: Visual = (
	{ wide, tall, block, say, frame, line, dot },
	time,
) => {
	const step = Math.floor(time / SECONDS_PER_STEP) % AGENT.length;
	const share = eased(((time / SECONDS_PER_STEP) % 1) * 1.6);
	const each = Math.floor(wide / 3);
	const active = PHASES.findIndex(([name]) => name === AGENT[step][0]);

	PHASES.forEach(([name, colour], index) => {
		const isNow = index === active;
		if (isNow) block(index * each + 1, 1, each - 6, 4, colour, 0.35);
		frame(index * each, 0, each - 4, 6, colour, isNow ? 1 : 0.4);
		say(index * each + 3, 2, name, isNow ? "plain" : colour);
		if (index < 2)
			line(
				index * each + each - 3,
				3,
				index * each + each - 1,
				3,
				"comment",
				1,
				">",
			);
	});

	line(4, 8, each * 2 + 6, 8, "comment", 0.6);
	dot(4, 7, "^", "comment");
	dot(mixed(each * 2 + 6, 4, share), 8, "@", "string");
	AGENT.slice(0, step + 1).forEach(([name, text, colour], row) => {
		const top = 10 + row * 2;
		if (top > tall - 2) return;

		say(0, top, name, colour, row === step ? 1 : 0.6);
		say(12, top, text, "plain", row === step ? 1 : 0.55);
	});
};
