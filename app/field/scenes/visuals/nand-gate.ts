import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const SECONDS_PER_ROW = 1.7;
const TRUTH_TABLE = [
	[0, 0, 1],
	[0, 1, 1],
	[1, 0, 1],
	[1, 1, 0],
];
const MIDDLE_ROW = 7;
const GATE_WIDE = 14;

const colourOf = (bit: number): CodeColour => (bit ? "string" : "comment");

const wireOf = (bit: number) => (bit ? "=" : "-");

export const visual: Visual = (
	{ wide, tall, frame, line, block, say, sayMiddle },
	time,
) => {
	const row = Math.floor(time / SECONDS_PER_ROW) % TRUTH_TABLE.length;
	const [a, b, out] = TRUTH_TABLE[row];
	const gateLeft = Math.floor(wide * 0.2);
	const gateRight = gateLeft + GATE_WIDE;

	line(5, MIDDLE_ROW - 3, gateLeft, MIDDLE_ROW - 3, colourOf(a), 1, wireOf(a));
	line(5, MIDDLE_ROW + 3, gateLeft, MIDDLE_ROW + 3, colourOf(b), 1, wireOf(b));
	line(
		gateRight,
		MIDDLE_ROW,
		gateRight + 7,
		MIDDLE_ROW,
		colourOf(out),
		1,
		wireOf(out),
	);
	frame(gateLeft, MIDDLE_ROW - 5, GATE_WIDE, 11, "type");
	sayMiddle(gateLeft + GATE_WIDE / 2, MIDDLE_ROW - 1, "NAND", "type");
	say(0, MIDDLE_ROW - 4, String(a), colourOf(a));
	say(0, MIDDLE_ROW + 2, String(b), colourOf(b));
	say(gateRight + 9, MIDDLE_ROW - 1, String(out), colourOf(out));

	const tableLeft = Math.max(wide - 18, gateRight + 13);
	say(tableLeft, 0, "a b out", "comment");
	TRUTH_TABLE.forEach(([first, second, result], index) => {
		const isNow = index === row;
		if (isNow) block(tableLeft - 1, 3 + index * 3, 17, 2, "string", 0.3);
		say(
			tableLeft,
			3 + index * 3,
			`${first} ${second}  ${result}`,
			isNow ? "plain" : "comment",
		);
	});

	sayMiddle(
		wide / 2,
		Math.min(tall - 3, 18),
		"every chip is made of this",
		"comment",
	);
};
