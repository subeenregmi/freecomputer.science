import type { Scene } from "../scene.ts";

const POSTS = [
	"Why the cache was cold",
	"I read the whole RFC",
	"A bug that hid for 9 years",
	"Notes on writing a shell",
	"The fastest loop I know",
	"What fsync really does",
	"My kernel boots!",
];
const POSTS_PER_SECOND = 0.55;
const CARD_ROWS = 5;

export const scene = (): Scene => ({
	draw: (sheet, { time }) => {
		const beat = time * POSTS_PER_SECOND;
		const newest = Math.floor(beat);
		const slide = Math.min((beat % 1) * 4, 1);
		const wide = Math.min(sheet.width - 4, 38);
		const left = Math.floor((sheet.width - wide) / 2);
		const count = Math.ceil(sheet.height / CARD_ROWS) + 1;

		for (let index = 0; index < count; index++) {
			const number = newest - index + POSTS.length * 40;
			const y = Math.round((index - 1 + slide) * CARD_ROWS) + 1;
			const isNew = index === 0;
			const day = String(28 - (number % 27)).padStart(2, "0");

			sheet.box(left, y, wide, 4, { tone: isNew ? 1 : 0.45 });
			sheet.write(left + 2, y + 1, POSTS[number % POSTS.length], {
				tone: isNew ? 1 : 0.75,
				isBright: isNew,
			});
			sheet.write(left + 2, y + 2, `posted on the ${day}th`, { tone: 0.45 });
			if (isNew)
				sheet.write(left + wide - 6, y + 2, "NEW", { isInverse: true });
		}
	},
});
