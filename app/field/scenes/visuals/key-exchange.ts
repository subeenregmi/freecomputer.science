import type { CodeColour } from "@/code/highlight.ts";
import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const KEY_STEPS = [
	"both know yellow",
	"each picks a secret",
	"mix it, and swap",
	"add your own secret",
	"the same key, never sent",
];
const PICK_SECRET = 1;
const SWAP_MIXES = 2;
const ADD_OWN_SECRET = 3;
const SAME_KEY = 4;
const SECONDS_PER_STEP = 2.1;
const DONE_PAUSE_STEPS = 0.6;

export const visual: Visual = ({ wide, tall, block, say, line, dot }, time) => {
	const beat =
		(time / SECONDS_PER_STEP) % (KEY_STEPS.length + DONE_PAUSE_STEPS);
	const step = Math.min(Math.floor(beat), KEY_STEPS.length - 1);
	const share = eased((beat % 1) * 1.6);
	const [left, right] = [2, wide - 16];

	const jar = (x: number, y: number, colours: CodeColour[], tone = 1) => {
		colours.forEach((colour, index) => {
			block(x, y + index, 12, 1, colour, tone);
		});
	};

	say(left, 0, "you", "type");
	say(right, 0, "them", "function");
	line(wide / 2, 3, wide / 2, tall - 4, "comment", 0.5, ":");
	jar(left, 3, ["string", "string"]);
	jar(right, 3, ["string", "string"]);
	if (step >= PICK_SECRET) {
		jar(left, 7, ["type", "type"]);
		jar(right, 7, ["function", "function"]);
	}
	if (step >= SWAP_MIXES) {
		const swap = step === SWAP_MIXES ? share : 1;
		jar(mixed(left, right, swap), 11, ["string", "type"]);
		jar(mixed(right, left, swap), 14, ["string", "function"]);
		if (step === SWAP_MIXES) dot(wide / 2, 12, "?", "keyword");
	}
	if (step >= ADD_OWN_SECRET) {
		const tone = step === ADD_OWN_SECRET ? share : 1;
		jar(left, 17, ["string", "function", "type"], tone);
		jar(right, 17, ["string", "function", "type"], tone);
	}

	say(0, tall - 2, KEY_STEPS[step], step === SAME_KEY ? "string" : "comment");
};
