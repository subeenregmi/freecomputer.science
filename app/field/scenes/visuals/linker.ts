import type { CodeColour } from "@/code/highlight.ts";
import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const PARTS_PER_SECOND = 0.75;
const DONE_PAUSE_PARTS = 2.5;
const BOX_WIDE = 22;

const PARTS: {
	file: number;
	colour: CodeColour;
	name: string;
	size: number;
	to: number;
}[] = [
	{ file: 0, colour: "type", name: ".text", size: 3, to: 0 },
	{ file: 0, colour: "string", name: ".data", size: 2, to: 2 },
	{ file: 1, colour: "type", name: ".text", size: 4, to: 1 },
	{ file: 1, colour: "string", name: ".data", size: 2, to: 3 },
];

export const visual: Visual = ({ wide, tall, block, say, frame }, time) => {
	const beat = (time * PARTS_PER_SECOND) % (PARTS.length + DONE_PAUSE_PARTS);
	const right = wide - BOX_WIDE - 2;

	const topOf = (place: number) =>
		3 +
		PARTS.filter(({ to }) => to < place).reduce(
			(sum, { size }) => sum + size + 1,
			0,
		) +
		(place > 1 ? 1 : 0);

	say(0, 0, "main.o", "comment");
	say(0, tall / 2, "uart.o", "comment");
	say(right, 0, "program", "comment");
	frame(right - 1, 2, BOX_WIDE + 2, tall - 3, "comment", 0.6);
	PARTS.forEach(({ file, colour, name, size, to }, index) => {
		const share = eased(beat - index);
		const before = PARTS.slice(0, index).filter((part) => part.file === file);
		const fromY =
			file * (tall / 2) +
			3 +
			before.reduce((sum, part) => sum + part.size + 1, 0);
		const x = mixed(0, right, share);
		const y = mixed(fromY, topOf(to), share);

		block(0, fromY, BOX_WIDE, size, colour, 0.12);
		block(x, y, BOX_WIDE, size, colour, 0.55);
		say(x + 2, y + (size - 2) / 2, name, "plain");
	});
};
