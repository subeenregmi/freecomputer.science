import type { CodeColour } from "@/code/highlight.ts";
import { clamped } from "../maths.ts";
import type { Visual } from "../pen.ts";

const CYCLES_PER_SECOND = 1.9;
const LOOP_CYCLES = 16;
const LAST_CYCLE = 11;

const ISSUED: [string, number, number, CodeColour][] = [
	["load", 0, 9, "keyword"],
	["add ", 9, 2, "keyword"],
	["mul ", 2, 4, "function"],
	["add ", 6, 2, "function"],
	["sub ", 3, 2, "type"],
	["xor ", 5, 2, "type"],
];

export const visual: Visual = ({ wide, tall, block, say, line }, time) => {
	const now = (time * CYCLES_PER_SECOND) % LOOP_CYCLES;
	const left = 14;
	const each = (wide - left - 6) / LAST_CYCLE;

	const ends = ISSUED.map(([, start, length]) => start + length);
	const finishOrder = ends.map(
		(end, index) =>
			ends.filter(
				(other, place) => other < end || (other === end && place < index),
			).length + 1,
	);

	ISSUED.forEach(([name, start, length, colour], row) => {
		const top = row * 3;
		const isDone = now >= start + length;
		say(0, top, `${row + 1} ${name}`, now >= start ? colour : "comment");
		block(left + start * each, top, length * each - 1, 2, colour, 0.18);
		block(
			left + start * each,
			top,
			clamped((now - start) / length) * length * each - 1,
			2,
			colour,
		);
		if (isDone) say(wide - 4, top, String(finishOrder[row]), "string");
	});

	const at = left + Math.min(now, LAST_CYCLE) * each;
	line(at, 0, at, Math.min(18, tall - 3), "plain", 0.5, ":");
	say(0, 19, "starts in order, ends out of it", "comment");
};
