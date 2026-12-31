import { type Scene, typed } from "../scene.ts";

const LINES = [
	"# How it works",
	"",
	"Most people never ask what",
	"happens between the key",
	"and the letter. This is",
	"what happens.",
	"",
	"First, a switch closes.",
	"The keyboard sees it and",
	"sends a number: 0x04.",
	"",
	"  > what number?",
	"",
	"The one that means 'a'.",
];
const LETTER_COUNT = LINES.join("").length;
const LETTERS_PER_SECOND = 22;
const DONE_PAUSE_LETTERS = 70;
const TEXT_WIDE = 30;

export const scene = (): Scene => ({
	draw: (sheet, { time }) => {
		const letters = Math.floor(
			(time * LETTERS_PER_SECOND) % (LETTER_COUNT + DONE_PAUSE_LETTERS),
		);
		const left = Math.max(Math.floor((sheet.width - TEXT_WIDE) / 2), 1);
		const top = Math.max(Math.floor((sheet.height - LINES.length) / 2), 0);
		const shown = typed(LINES, letters);
		const last = shown.findLastIndex((line) => line !== "");

		shown.forEach((line, row) => {
			const isHeading = row === 0;
			sheet.write(left, top + row, line, {
				tone: isHeading ? 1 : 0.8,
				isBright: isHeading,
			});
		});

		const isCursorLit = time % 1 < 0.6;
		if (isCursorLit) {
			const column = left + (shown[last]?.length ?? 0);
			sheet.write(column, top + Math.max(last, 0), " ", { isInverse: true });
		}
	},
});
