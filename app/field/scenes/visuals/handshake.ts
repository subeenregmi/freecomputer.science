import type { CodeColour } from "@/code/highlight.ts";
import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const MESSAGES_PER_SECOND = 1.1;
const DONE_PAUSE_MESSAGES = 2.5;

const EXCHANGE: [string, boolean, CodeColour][] = [
	["SYN", true, "type"],
	["SYN ACK", false, "function"],
	["ACK", true, "type"],
	["GET /", true, "string"],
	["200 OK", false, "function"],
];

export const visual: Visual = (
	{ wide, tall, line, say, sayMiddle, dot },
	time,
) => {
	const beat =
		(time * MESSAGES_PER_SECOND) % (EXCHANGE.length + DONE_PAUSE_MESSAGES);
	const [left, right] = [4, wide - 5];
	const each = Math.floor((tall - 4) / EXCHANGE.length);

	say(0, 0, "browser", "type");
	say(wide - 12, 0, "server", "function");
	line(left, 2, left, tall - 1, "type", 0.6, "|");
	line(right, 2, right, tall - 1, "function", 0.6, "|");

	EXCHANGE.forEach(([name, isOut, colour], index) => {
		const share = eased(beat - index);
		if (share === 0) return;

		const y = 3 + index * each;
		const from = isOut ? left + 1 : right - 1;
		const to = isOut ? right - 1 : left + 1;
		const tip = mixed(from, to, share);
		const tipY = y + each * 0.5 * share;

		line(from, y, tip, tipY, colour, 0.8, "-");
		dot(tip, tipY, isOut ? ">" : "<", colour);
		if (share > 0.6) sayMiddle(wide / 2, y, ` ${name} `, colour);
	});
};
