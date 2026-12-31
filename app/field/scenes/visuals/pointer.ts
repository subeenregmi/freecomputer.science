import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const SECONDS_PER_LINE = 1.8;
const LINES = ["int i = 10;", "int *p = &i;", "*p = 20;", 'printf("%d", i);'];
const DECLARE_POINTER = 1;
const WRITE_THROUGH = 2;
const PRINT = 3;

export const visual: Visual = (
	{ wide, tall, frame, block, line, dot, code, sayMiddle },
	time,
) => {
	const step = Math.floor(time / SECONDS_PER_LINE) % LINES.length;
	const left = 4;
	const right = wide - 22;
	const isWriting = step === WRITE_THROUGH;
	const held = step < WRITE_THROUGH ? "10" : "20";

	frame(right, 2, 18, 7, isWriting ? "string" : "type");
	if (isWriting) block(right + 1, 3, 16, 5, "string", 0.25);
	sayMiddle(right + 9, 5, held, isWriting ? "string" : "number");
	sayMiddle(right + 9, 0, "i", "type");
	if (step >= DECLARE_POINTER) {
		const reach =
			step === DECLARE_POINTER ? eased((time % SECONDS_PER_LINE) * 1.4) : 1;
		frame(left, 2, 12, 7, "keyword");
		sayMiddle(left + 6, 0, "p", "keyword");
		sayMiddle(left + 6, 5, "*", "keyword");
		const tip = mixed(left + 12, right - 1, reach);
		line(left + 12, 5, tip, 5, "keyword", 1, "=");
		dot(tip, 5, ">", "keyword");
	}
	code(left, Math.min(tall - 6, 13), LINES[step]);
	if (step === PRINT) code(left, Math.min(tall - 3, 17), "// 20");
};
