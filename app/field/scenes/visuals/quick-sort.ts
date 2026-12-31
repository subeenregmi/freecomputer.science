import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const SPLIT_ROWS = [
	{ list: [5, 2, 8, 1, 9, 3, 7], gaps: [], pivots: [] },
	{ list: [2, 1, 3, 5, 8, 9, 7], gaps: [3, 4], pivots: [5] },
	{ list: [1, 2, 3, 5, 7, 8, 9], gaps: [1, 2, 3, 4, 5, 6], pivots: [5, 2, 8] },
	{ list: [1, 2, 3, 5, 7, 8, 9], gaps: [], pivots: [1, 2, 3, 5, 7, 8, 9] },
];
const CAPTIONS = ["pick a pivot", "split: small, big", "split again", "sorted"];
const ROWS_PER_SECOND = 0.55;
const SORTED_PAUSE_ROWS = 1.5;

export const visual: Visual = ({ wide, tall, sayMiddle, line, say }, time) => {
	const beat =
		(time * ROWS_PER_SECOND) % (SPLIT_ROWS.length + SORTED_PAUSE_ROWS);
	const level = Math.min(Math.floor(beat), SPLIT_ROWS.length - 1);
	const isSorted = level === SPLIT_ROWS.length - 1;
	const share = isSorted ? 0 : eased((beat % 1) * 1.6);
	const each = Math.floor((wide - 8) / 8);
	const gap = Math.floor((tall - 4) / 3);
	const spotOf = (value: number, row: number) => {
		const { list, gaps } = SPLIT_ROWS[row];
		const place = list.indexOf(value);
		const spread = gaps.filter((cut) => place >= cut).length - gaps.length / 2;

		return { x: wide / 2 + (place - 3) * each + spread, y: row * gap };
	};

	SPLIT_ROWS.slice(0, level + 1).forEach(({ list, pivots }, row) => {
		for (const value of list) {
			const { x, y } = spotOf(value, row);
			const isPivot = (pivots as number[]).includes(value);
			sayMiddle(
				x,
				y,
				String(value),
				isPivot ? "string" : "type",
				row === level ? 1 : 0.5,
			);
		}
	});
	if (share > 0) {
		for (const value of SPLIT_ROWS[level].list) {
			const [from, to] = [spotOf(value, level), spotOf(value, level + 1)];
			line(
				from.x - 1,
				from.y + 2,
				mixed(from.x, to.x, share) - 1,
				mixed(from.y + 2, to.y - 1, share),
				"comment",
				0.7,
			);
		}
	}

	say(0, tall - 2, CAPTIONS[level], isSorted ? "function" : "comment");
};
