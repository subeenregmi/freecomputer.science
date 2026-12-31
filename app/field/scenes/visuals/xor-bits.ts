import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const WORD = "HELLO";
const KEY = "K";
const SECONDS_PER_LETTER = 3.4;
const RESULT_ROW = 2;

const bitsOf = (letter: string) =>
	letter.charCodeAt(0).toString(2).padStart(8, "0");

export const visual: Visual = ({ wide, tall, block, say }, time) => {
	const letter = WORD[Math.floor(time / SECONDS_PER_LETTER) % WORD.length];
	const column = Math.floor(
		((time % SECONDS_PER_LETTER) / SECONDS_PER_LETTER) * 11,
	);
	const keyBits = bitsOf(KEY);
	const result = [...bitsOf(letter)]
		.map((bit, index) => (bit === keyBits[index] ? "0" : "1"))
		.join("");
	const rows: [string, string, CodeColour][] = [
		[letter, bitsOf(letter), "type"],
		[KEY, keyBits, "string"],
		["?", result, "keyword"],
	];
	const each = Math.floor((wide - 8) / 8);

	rows.forEach(([name, bits, colour], row) => {
		const top = row * Math.min(Math.floor((tall - 2) / 3), 6);
		say(0, top + 1, name, colour);
		[...bits].forEach((bit, index) => {
			const isUnsolved = row === RESULT_ROW && index > column;
			if (isUnsolved) return;

			const isNow = index === column;
			const zeroTone = isNow ? 0.4 : 0.18;
			block(
				7 + index * each,
				top,
				each - 1,
				4,
				colour,
				bit === "1" ? 0.85 : zeroTone,
			);
			if (bit === "0")
				say(7 + index * each + each / 2 - 1.5, top + 1, bit, colour);
		});
	});
	say(0, tall - 2, "same is 0, different is 1", "comment");
};
