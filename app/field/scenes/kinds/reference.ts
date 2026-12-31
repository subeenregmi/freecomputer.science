import { eased } from "../maths.ts";
import type { Scene } from "../scene.ts";

const CARDS = [
	"ADD   add two numbers",
	"AND   both bits set",
	"CALL  run a function",
	"CMP   compare",
	"JMP   go somewhere else",
	"LEA   compute an address",
	"MOV   copy a value",
	"MUL   multiply",
	"NOP   do nothing",
	"POP   take from the stack",
	"PUSH  put on the stack",
	"RET   go back",
	"SUB   subtract",
	"XOR   one or the other",
];
const SEARCHES = ["MOV", "RET", "CALL", "XOR", "LEA", "NOP"];
const SECONDS_PER_SEARCH = 3;
const LETTERS_PER_SECOND = 7;
const FIRST_CARD_ROW = 6;

const cardOf = (word: string) =>
	CARDS.findIndex((card) => card.startsWith(`${word} `));

export const scene = (): Scene => ({
	draw: (sheet, { time }) => {
		const wide = Math.min(sheet.width - 6, 34);
		const left = Math.floor((sheet.width - wide) / 2);
		const search = Math.floor(time / SECONDS_PER_SEARCH);
		const word = SEARCHES[search % SEARCHES.length];
		const before = SEARCHES[(search + SEARCHES.length - 1) % SEARCHES.length];
		const within = time % SECONDS_PER_SEARCH;
		const typedWord = word.slice(0, Math.floor(within * LETTERS_PER_SECOND));
		const scrolled = eased((within - 0.7) / 0.7);
		const lens = cardOf(before) + (cardOf(word) - cardOf(before)) * scrolled;

		sheet.box(left, 1, wide, 3);
		sheet.write(left + 2, 2, `> ${typedWord}`, { isBright: true });
		const isCursorLit = time % 1 < 0.6;
		if (isCursorLit)
			sheet.write(left + 4 + typedWord.length, 2, " ", { isInverse: true });

		CARDS.forEach((card, row) => {
			const away = Math.abs(row - lens);
			const isFound = away < 0.5;

			sheet.write(left, FIRST_CARD_ROW + row, ` ${card}`.padEnd(wide), {
				isInverse: isFound,
				tone: isFound ? 1 : Math.max(0.75 - away * 0.09, 0.25),
			});
		});

		sheet.write(left, 21, "-".repeat(wide), { tone: 0.4 });
		sheet.write(left, 22, scrolled === 1 ? "1 result" : "looking...", {
			tone: 0.7,
		});
	},
});
