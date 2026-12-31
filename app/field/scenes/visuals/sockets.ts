import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const MESSAGES = ["Hello!", "Hi, you"];
const CALLS = ["socket", "connect", "send", "recv"];
const CONNECT = 1;
const SEND = 2;
const RECEIVE = 3;
const TRIPS_PER_SECOND = 0.55;
const BOX_WIDE = 14;

export const visual: Visual = (
	{ wide, tall, frame, say, sayMiddle, line, block },
	time,
) => {
	const beat = (time * TRIPS_PER_SECOND) % 2;
	const isReply = beat >= 1;
	const share = eased((beat % 1) * 1.25);
	const top = 3;

	const text = MESSAGES[isReply ? 1 : 0];
	const [start, end] = [BOX_WIDE + 1, wide - BOX_WIDE - 2 - text.length * 2];
	const x = mixed(isReply ? end : start, isReply ? start : end, share);

	frame(0, top, BOX_WIDE, 9, "type");
	frame(wide - BOX_WIDE, top, BOX_WIDE, 9, "function");
	sayMiddle(BOX_WIDE / 2, top + 4, "you", "type");
	sayMiddle(wide - BOX_WIDE / 2, top + 4, "them", "function");
	line(BOX_WIDE, top + 4, wide - BOX_WIDE - 1, top + 4, "comment", 0.6);
	block(
		x,
		top + 2,
		text.length * 2 + 2,
		4,
		isReply ? "function" : "string",
		0.35,
	);
	say(x + 1, top + 3, text, "plain");

	const sendingCall = share < 0.2 ? CONNECT : SEND;
	const active = isReply ? RECEIVE : sendingCall;
	const row = Math.min(tall - 4, 16);
	let left = 0;
	CALLS.forEach((call, index) => {
		say(left, row, call, index === active ? "string" : "comment");
		left += (call.length + 1) * 2;
	});
};
