import { clamped, eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const DIGITS = [
	["01110", "10001", "00001", "00110", "00001", "10001", "01110"],
	["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
	["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
];

const DIGIT_NAMES = [3, 7, 4];
const SECONDS_PER_DIGIT = 3.5;

export const visual: Visual = ({ wide, tall, block, say }, time) => {
	const now = Math.floor(time / SECONDS_PER_DIGIT) % DIGITS.length;
	const sure = eased(((time % SECONDS_PER_DIGIT) - 0.8) / 1.2);
	const each = Math.min(Math.floor((wide * 0.42) / 5), 5);

	DIGITS[now].forEach((row, y) => {
		[...row].forEach((pixel, x) => {
			const isRead = y / 7 < clamped((time % SECONDS_PER_DIGIT) / 0.9);
			block(
				x * each,
				y * 3,
				each,
				3,
				isRead ? "string" : "plain",
				pixel === "1" ? 0.95 : 0.1,
			);
		});
	});

	const left = each * 5 + 6;
	const gap = (tall - 1) / 10;
	for (let digit = 0; digit < 10; digit++) {
		const isAnswer = digit === DIGIT_NAMES[now];
		const guess = 0.12 + 0.1 * Math.sin(digit * 2.4 + now);
		const share = mixed(guess, isAnswer ? 0.97 : 0.03, sure);
		const top = digit * gap;
		const isChosen = isAnswer && sure > 0.5;

		block(
			left + 5,
			top,
			Math.max(share * (wide - left - 6), 1),
			1.4,
			isChosen ? "function" : "type",
			isAnswer ? 1 : 0.6,
		);
		if (digit % 2 === 1 || isAnswer)
			say(
				left,
				Math.min(top, tall - 2),
				String(digit),
				isChosen ? "function" : "comment",
			);
	}
};
