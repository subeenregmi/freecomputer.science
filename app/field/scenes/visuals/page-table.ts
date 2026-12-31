import type { CodeColour } from "@/code/highlight.ts";
import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const FRAME_OF_PAGE = [3, 0, 5, 1, 4];
const FRAME_COUNT = 6;
const SECONDS_PER_PAGE = 1.5;

export const visual: Visual = ({ wide, line, block, say, dot }, time) => {
	const now = Math.floor(time / SECONDS_PER_PAGE) % FRAME_OF_PAGE.length;
	const share = eased(((time / SECONDS_PER_PAGE) % 1) * 1.7);
	const right = wide - 16;

	const lookOf = (frame: number): [CodeColour, number] => {
		const isHit = FRAME_OF_PAGE[now] === frame && share === 1;
		if (isHit) return ["string", 1];

		const isUsed = FRAME_OF_PAGE.includes(frame);
		return isUsed ? ["function", 0.5] : ["comment", 0.18];
	};

	say(0, 0, "virtual", "comment");
	say(right, 0, "memory", "comment");
	for (let frame = 0; frame < FRAME_COUNT; frame++) {
		block(right, 3 + frame * 3, 14, 2, ...lookOf(frame));
	}
	FRAME_OF_PAGE.forEach((frame, page) => {
		const isNow = page === now;
		const [fromY, toY] = [3.5 + page * 3, 3.5 + frame * 3];

		line(
			16,
			fromY,
			right - 2,
			toY,
			isNow ? "string" : "comment",
			isNow ? 1 : 0.4,
		);
		block(0, 3 + page * 3, 14, 2, isNow ? "string" : "type", isNow ? 1 : 0.5);
		if (isNow)
			dot(mixed(16, right - 2, share), mixed(fromY, toY, share), "@", "plain");
	});
};
