import type { CodeColour } from "@/code/highlight.ts";
import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const LOOP_SECONDS = 8;
const EATEN_AT = 3.4;
const HATCHED_AT = 5;

export const visual: Visual = ({ wide, tall, block, line, say }, time) => {
	const beat = time % LOOP_SECONDS;
	const walked = eased((beat - 0.8) / 2.2);
	const isFed = beat > EATEN_AT;
	const isHatched = beat > HATCHED_AT;
	const row = Math.floor(tall * 0.3);
	const bite = isFed ? 0.1 : Math.abs(Math.sin(time * 5));
	const x = mixed(2, wide - 40, walked);
	const nest = Math.floor(tall * 0.62);

	const egg = (left: number, top: number, colour: CodeColour) => {
		block(left + 1, top, 4, 1, colour);
		block(left, top + 1, 6, 2, colour);
		block(left + 1, top + 3, 4, 1, colour);
	};

	if (!isHatched) {
		const tone = isFed ? 1 - (beat - EATEN_AT) / 1.6 : 1;
		block(x, row, 14, 3, "function", tone);
		block(x - 5, row + 1, 5, 1, "function", tone);
		block(x + 1, row + 3, 2, 1, "function", tone);
		block(x + 10, row + 3, 2, 1, "function", tone);
		line(x + 14, row + 1, x + 24, row + 1 - bite * 4, "function", tone, "#");
		line(x + 14, row + 2, x + 24, row + 2 + bite * 3, "function", tone, "#");
		block(x + 11, row - 1, 2, 1, "plain", tone);
	}
	if (!isFed) egg(wide - 9, row - 1, "keyword");

	const nestLeft = wide / 2 - 10;
	const colour: CodeColour = isHatched ? "keyword" : "function";
	egg(nestLeft, nest, colour);
	egg(nestLeft + 12, nest, colour);

	const captionNow = () => {
		if (isHatched) return "its eggs hatch as the meal";
		return isFed ? "it eats, and it dies" : "a function is hungry";
	};
	say(0, tall - 2, captionNow(), isHatched ? "keyword" : "comment");
};
