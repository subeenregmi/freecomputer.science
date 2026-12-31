import type { Visual } from "../pen.ts";

const STEPS_PER_SECOND = 11;
const SORTED_PAUSE_STEPS = 35;

const sortFrames = (() => {
	const values = [9, 4, 13, 2, 11, 7, 15, 1, 12, 6, 16, 3, 10, 5, 14, 8];
	const frames: { values: number[]; from: number; to: number }[] = [];

	const sort = (from: number, to: number) => {
		if (to - from < 2) return;

		const middle = (from + to) / 2;
		sort(from, middle);
		sort(middle, to);

		const merged = values.slice(from, to).sort((one, other) => one - other);
		merged.forEach((value, index) => {
			values.splice(values.indexOf(value, from + index), 1);
			values.splice(from + index, 0, value);
			frames.push({ values: [...values], from, to });
		});
	};
	sort(0, values.length);

	return frames;
})();

export const visual: Visual = ({ wide, tall, block }, time) => {
	const step =
		Math.floor(time * STEPS_PER_SECOND) %
		(sortFrames.length + SORTED_PAUSE_STEPS);
	const isDone = step >= sortFrames.length;
	const { values, from, to } =
		sortFrames[Math.min(step, sortFrames.length - 1)];
	const each = Math.floor(wide / values.length);
	const left = Math.floor((wide - each * values.length) / 2);

	values.forEach((value, index) => {
		const isActive = index >= from && index < to;
		const height = Math.max(
			Math.round((value / values.length) * (tall - 1)),
			1,
		);
		const unsortedColour = isActive ? "string" : "type";

		block(
			left + index * each,
			tall - height,
			each - 1,
			height,
			isDone ? "function" : unsortedColour,
			isActive || isDone ? 1 : 0.55,
		);
	});
};
