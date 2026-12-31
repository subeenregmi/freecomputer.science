import type { CodeColour } from "@/code/highlight.ts";
import { clamped, eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const LOOP_SECONDS = 9;
const SMS_WRAPS_AT = 1.6;
const SLACK_WRAPS_AT = 3.2;
const SEND_AT = 5;
const LAYERS: [string, CodeColour, number][] = [
	["Slack", "keyword", SLACK_WRAPS_AT],
	["SMS", "string", SMS_WRAPS_AT],
	["Email", "function", 0],
];

export const visual: Visual = (
	{ wide, tall, frame, sayMiddle, say, block },
	time,
) => {
	const beat = time % LOOP_SECONDS;
	const high = Math.min(tall - 3, 18);

	LAYERS.forEach(([name, colour, after], depth) => {
		if (beat < after) return;

		const inset = depth * 3;
		const left = depth * 7;
		frame(left, inset, wide - left * 2, high - inset * 2, colour);
		say(left + 2, inset + 1, name, colour);
	});

	const pulse = clamped((beat - SEND_AT) / 2.6);
	if (beat > SEND_AT) {
		const x = mixed(0, wide / 2, eased(pulse));
		block(x, high / 2, 3, 2, "plain");
	}

	const captionNow = () => {
		if (beat < SMS_WRAPS_AT) return "send an email";
		return beat < SLACK_WRAPS_AT ? "wrap it: and a text" : "wrap it again";
	};
	sayMiddle(wide / 2, tall - 2, captionNow(), "comment");
};
