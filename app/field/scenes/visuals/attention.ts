import type { Visual } from "../pen.ts";

const SENTENCE = ["the", "cat", "sat", "since", "it", "was", "tired"];

const LOOKS = [
	[1],
	[0.35, 0.65],
	[0.1, 0.6, 0.3],
	[0.05, 0.2, 0.45, 0.3],
	[0.04, 0.72, 0.08, 0.06, 0.1],
	[0.03, 0.22, 0.08, 0.05, 0.5, 0.12],
	[0.02, 0.38, 0.05, 0.05, 0.26, 0.14, 0.1],
];

const WORDS_PER_SECOND = 0.8;
const STRONG_LOOK = 0.3;

export const visual: Visual = ({ wide, block, say }, time) => {
	const now = Math.floor(time * WORDS_PER_SECOND) % SENTENCE.length;
	const left = 14;
	const each = Math.floor((wide - left) / SENTENCE.length);

	SENTENCE.forEach((word, row) => {
		const top = row * 3;
		const isNow = row === now;
		const isLookedAt = LOOKS[now][row] > STRONG_LOOK;
		const otherColour = isLookedAt ? "function" : "comment";

		say(0, top, word, isNow ? "string" : otherColour);
		SENTENCE.forEach((_, column) => {
			const share = LOOKS[row][column] ?? 0;
			const isHidden = column > row;
			const shownColour = isNow ? "string" : "type";

			block(
				left + column * each,
				top,
				each - 1,
				2,
				isHidden ? "comment" : shownColour,
				isHidden ? 0.08 : 0.12 + share * 1.1,
			);
		});
	});
};
