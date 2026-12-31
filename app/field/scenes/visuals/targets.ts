import type { CodeColour } from "@/code/highlight.ts";
import { clamped, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const LOOP_SECONDS = 5;
const LANES: { size: number; seconds: number; colour: CodeColour }[] = [
	{ size: 3, seconds: 2.6, colour: "keyword" },
	{ size: 14, seconds: 0.9, colour: "function" },
];

export const visual: Visual = ({ wide, tall, block, dot, say }, time) => {
	const beat = time % LOOP_SECONDS;
	const gap = Math.floor((tall - 3) / 2);

	LANES.forEach(({ size, seconds, colour }, lane) => {
		const top = lane * gap;
		const share = 1 - (1 - clamped(beat / seconds)) ** 3;
		const isHit = beat >= seconds;
		const x = mixed(2, wide - size / 2 - 2, share);
		block(
			wide - size - 1,
			top + 2,
			size,
			lane === 0 ? 2 : 5,
			colour,
			isHit ? 1 : 0.4,
		);
		dot(x, top + 3, "^", "plain");
		dot(x + 1, top + 4, "\\", "plain");
		say(
			0,
			top,
			`${Math.min(beat, seconds).toFixed(1)} s`,
			isHit ? colour : "comment",
		);
	});
	say(0, tall - 2, "big targets are faster", "comment");
};
