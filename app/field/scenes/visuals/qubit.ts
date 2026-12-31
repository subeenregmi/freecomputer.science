import { type Visual, WIDE_PER_TALL } from "../pen.ts";

const EQUATOR_SQUASH = 0.28;

export const visual: Visual = (
	{ wide, tall, ring, line, dot, say, sayMiddle, block },
	time,
) => {
	const down = Math.min(tall / 2 - 3, 9);
	const across = down * WIDE_PER_TALL;
	const [x, y] = [across + 3, tall / 2];
	const tilt = (1 - Math.cos(time * 0.7)) * 0.5 * Math.PI;
	const turn = time * 1.3;

	ring(x, y, across, down, ".", "comment");
	ring(x, y, across, down * EQUATOR_SQUASH, ".", "comment", 0.6);
	line(x, y - down, x, y + down, "comment", 0.4, ":");

	const tip = {
		x: x + Math.sin(tilt) * Math.cos(turn) * across,
		y:
			y -
			Math.cos(tilt) * down +
			Math.sin(tilt) * Math.sin(turn) * down * EQUATOR_SQUASH,
	};
	line(x, y, tip.x, tip.y, "keyword", 1, "#");
	dot(tip.x, tip.y, "@", "string");
	sayMiddle(x, y - down - 2, "|0>", "type");
	sayMiddle(x, y + down + 1, "|1>", "type");

	const zeroShare = Math.cos(tilt / 2) ** 2;
	const left = x + across + 5;
	const room = wide - left - 1;
	[zeroShare, 1 - zeroShare].forEach((share, index) => {
		const top = y - 6 + index * 7;
		say(
			left,
			top,
			`${index}  ${Math.round(share * 100)}%`,
			index === 0 ? "function" : "parameter",
		);
		block(
			left,
			top + 2,
			Math.max(share * room, 1),
			2,
			index === 0 ? "function" : "parameter",
		);
	});
};
