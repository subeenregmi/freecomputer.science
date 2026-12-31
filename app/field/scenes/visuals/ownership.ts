import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const LOOP_SECONDS = 9;
const MOVED_AT = 3;
const ERROR_AT = 5.5;

export const visual: Visual = (
	{ wide, tall, frame, line, dot, code, sayMiddle, block },
	time,
) => {
	const beat = time % LOOP_SECONDS;
	const hasMoved = beat > MOVED_AT;
	const share = eased((beat - MOVED_AT) * 1.2);
	const isError = beat > ERROR_AT;
	const heap = wide - 16;

	code(0, 0, 'let a = String::from("hi");');
	if (hasMoved) code(0, 2, "let b = a;");
	if (isError) code(0, 4, "// a is gone: a was moved");

	const top = 8;
	frame(0, top, 12, 5, hasMoved ? "comment" : "string", hasMoved ? 0.6 : 1);
	const restingColour = hasMoved ? "comment" : "string";
	sayMiddle(6, top + 2, "a", isError ? "keyword" : restingColour);
	if (hasMoved) {
		frame(0, top + 7, 12, 5, "function");
		sayMiddle(6, top + 9, "b", "function");
	}

	block(heap, top + 3, 14, 6, "string", 0.3);
	sayMiddle(heap + 7, top + 5, '"hi"', "string");

	const from = mixed(top + 2, top + 9, share);
	const ownerColour = hasMoved ? "function" : "string";
	line(12, from, heap - 2, top + 6, ownerColour);
	dot(heap - 2, top + 6, ">", ownerColour);
	if (tall > 24)
		sayMiddle(wide / 2, tall - 2, "one owner at a time", "comment");
};
