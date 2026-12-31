import { clamped, eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const LOOP_SECONDS = 10;
const FIRST_CLICK_AT = 5;
const SECONDS_PER_CLICK = 1.33;
const HEADING_AT = 0.5;
const PARAGRAPH_AT = 1.4;
const BUTTON_AT = 2.4;
const MOUSE_AT = 3.6;

export const visual: Visual = (
	{ wide, tall, frame, block, say, sayMiddle, dot },
	time,
) => {
	const beat = time % LOOP_SECONDS;
	const clicks = Math.floor(clamped((beat - FIRST_CLICK_AT) / 4) * 3.99);
	const isShown = (after: number) => beat > after;
	const pointerShare = eased((beat - MOUSE_AT) * 0.9);
	const buttonLeft = Math.floor(wide / 2) - 10;

	frame(0, 0, wide, Math.min(tall, 21), "comment");
	if (isShown(HEADING_AT)) {
		block(2, 1, wide - 4, 3, "type", 0.35);
		say(4, 2, "<h1> My page", "type");
	}
	if (isShown(PARAGRAPH_AT)) {
		say(4, 6, "<p>", "keyword");
		block(12, 6, wide - 20, 1, "plain", 0.4);
		block(12, 7, wide - 30, 1, "plain", 0.4);
	}
	if (isShown(BUTTON_AT)) {
		const isPressed =
			clicks > 0 && ((beat - FIRST_CLICK_AT) / SECONDS_PER_CLICK) % 1 < 0.25;
		block(buttonLeft, 11, 20, 4, isPressed ? "function" : "string");
		sayMiddle(wide / 2, 12, "press", "plain");
		sayMiddle(
			wide / 2,
			17,
			clicks === 0 ? "<button>" : `clicked ${clicks}`,
			clicks === 0 ? "keyword" : "function",
		);
	}
	if (isShown(MOUSE_AT)) {
		const [x, y] = [
			mixed(wide - 6, buttonLeft + 13, pointerShare),
			mixed(19, 13, pointerShare),
		];
		dot(x, y, "\\", "plain");
		dot(x - 1, y - 1, "^", "plain");
	}
};
