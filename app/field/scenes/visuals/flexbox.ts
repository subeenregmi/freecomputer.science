import type { CodeColour } from "@/code/highlight.ts";
import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const JUSTIFY = [
	"flex-start",
	"center",
	"flex-end",
	"space-between",
	"space-around",
];
const SECONDS_PER_RULE = 2.4;
const FROG_COLOURS: CodeColour[] = ["function", "string", "keyword"];
const FROG_WIDE = 10;

export const visual: Visual = ({ wide, tall, block, say }, time) => {
	const beat = time / SECONDS_PER_RULE;
	const now = Math.floor(beat) % JUSTIFY.length;
	const before = (now + JUSTIFY.length - 1) % JUSTIFY.length;
	const share = eased((beat % 1) * 2.2);
	const free = wide - FROG_WIDE * FROG_COLOURS.length;
	const placeOf = (rule: number, index: number) =>
		[
			index * FROG_WIDE,
			free / 2 + index * FROG_WIDE,
			free + index * FROG_WIDE,
			index * (FROG_WIDE + free / 2),
			free / 6 + index * (FROG_WIDE + free / 3),
		][rule];

	say(0, 0, "justify-content:", "type");
	say(2, 2, JUSTIFY[now], "number");
	block(0, 6, wide, Math.min(tall - 7, 13), "type", 0.14);
	FROG_COLOURS.forEach((colour, index) => {
		block(placeOf(now, index) + 1, 14, FROG_WIDE - 2, 1, colour, 0.45);
		const x = mixed(placeOf(before, index), placeOf(now, index), share);
		const hop = Math.round(Math.sin(share * Math.PI) * 3);
		block(x + 1, 10 - hop, FROG_WIDE - 2, 4, colour);
		block(x + 1, 9 - hop, 2, 1, colour);
		block(x + FROG_WIDE - 3, 9 - hop, 2, 1, colour);
	});
};
