import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const SHAPES = [
	{ colour: "type", turns: [["1111"], ["1", "1", "1", "1"]] },
	{ colour: "string", turns: [["11", "11"]] },
	{
		colour: "number",
		turns: [
			["010", "111"],
			["10", "11", "10"],
			["111", "010"],
			["01", "11", "01"],
		],
	},
	{
		colour: "function",
		turns: [
			["011", "110"],
			["10", "11", "01"],
		],
	},
	{
		colour: "keyword",
		turns: [
			["110", "011"],
			["01", "11", "10"],
		],
	},
	{
		colour: "parameter",
		turns: [
			["001", "111"],
			["10", "10", "11"],
			["111", "100"],
			["11", "01", "01"],
		],
	},
] as const;

const WELL = { wide: 10, tall: 10 };
const PIECE_COUNT = 70;
const PIECES_PER_SECOND = 1.9;
const WEIGHTS = { lines: 0.76, height: 0.51, holes: 0.36, bumps: 0.18 };

type Well = (CodeColour | null)[][];

const tetrisMoves = (() => {
	let well: Well = Array.from({ length: WELL.tall }, () =>
		Array(WELL.wide).fill(null),
	);
	const moves: {
		before: Well;
		turn: readonly string[];
		colour: CodeColour;
		x: number;
		y: number;
		lines: number;
	}[] = [];
	const fits = (turn: readonly string[], x: number, y: number) =>
		turn.every((row, down) =>
			[...row].every(
				(cell, across) =>
					cell === "0" ||
					(y + down < WELL.tall && well[y + down][x + across] === null),
			),
		);
	const placed = (
		turn: readonly string[],
		colour: CodeColour,
		x: number,
		y: number,
	): Well =>
		well.map((row, down) =>
			row.map((cell, across) =>
				turn[down - y]?.[across - x] === "1" ? colour : cell,
			),
		);
	const scoreOf = (after: Well) => {
		const heights = Array.from({ length: WELL.wide }, (_, x) => {
			const top = after.findIndex((row) => row[x] !== null);
			return top < 0 ? 0 : WELL.tall - top;
		});

		const lines = after.filter((row) => row.every(Boolean)).length;
		const holes = heights.reduce(
			(sum, height, x) =>
				sum +
				after.slice(WELL.tall - height).filter((row) => row[x] === null).length,
			0,
		);
		const total = heights.reduce((sum, height) => sum + height, 0);
		const bumps = heights
			.slice(1)
			.reduce((sum, height, x) => sum + Math.abs(height - heights[x]), 0);

		return (
			lines * WEIGHTS.lines -
			total * WEIGHTS.height -
			holes * WEIGHTS.holes -
			bumps * WEIGHTS.bumps
		);
	};

	const shapeAt = (count: number) => {
		const shuffled =
			count * 5 + Math.floor(count / 6) * 2 + ((count * count) % 3);

		return SHAPES[shuffled % SHAPES.length];
	};

	let lines = 0;
	for (let count = 0; count < PIECE_COUNT; count++) {
		const { colour, turns } = shapeAt(count);
		let best = {
			score: -Infinity,
			turn: turns[0] as readonly string[],
			x: 0,
			y: 0,
		};
		for (const turn of turns) {
			for (let x = 0; x + turn[0].length <= WELL.wide; x++) {
				if (!fits(turn, x, 0)) continue;

				let y = 0;
				while (fits(turn, x, y + 1)) y++;

				const score = scoreOf(placed(turn, colour, x, y));
				if (score > best.score) best = { score, turn, x, y };
			}
		}
		if (best.score === -Infinity) break;

		moves.push({
			before: well,
			turn: best.turn,
			colour,
			x: best.x,
			y: best.y,
			lines,
		});

		const kept = placed(best.turn, colour, best.x, best.y).filter(
			(row) => !row.every(Boolean),
		);
		lines += WELL.tall - kept.length;
		well = [
			...Array.from({ length: WELL.tall - kept.length }, () =>
				Array(WELL.wide).fill(null),
			),
			...kept,
		];
	}

	return moves;
})();

export const visual: Visual = ({ wide, tall, block, say, frame }, time) => {
	const beat = (time * PIECES_PER_SECOND) % tetrisMoves.length;
	const { before, turn, colour, x, y, lines } = tetrisMoves[Math.floor(beat)];

	const high = Math.max(Math.floor((tall - 1) / WELL.tall), 1);
	const each = high * 2;
	const left = Math.max(Math.floor(wide / 2 - (each * WELL.wide) / 2 - 10), 1);
	const fallen = Math.floor(y * Math.min((beat % 1) * 1.35, 1));

	frame(
		left - 1,
		0,
		each * WELL.wide + 2,
		high * WELL.tall + 1,
		"comment",
		0.7,
	);

	before.forEach((row, down) => {
		row.forEach((cell, across) => {
			if (!cell) return;

			const isDarkSquare = (across + down) % 2 === 1;
			block(
				left + across * each,
				down * high,
				each,
				high,
				cell,
				isDarkSquare ? 0.8 : 0.95,
			);
		});
	});

	turn.forEach((row, down) => {
		[...row].forEach((cell, across) => {
			if (cell === "1")
				block(
					left + (x + across) * each,
					(fallen + down) * high,
					each,
					high,
					colour,
				);
		});
	});

	const right = left + each * WELL.wide + 5;
	say(right, 2, "lines", "comment");
	say(right, 4, String(lines), "string");
	say(right, 8, "pieces", "comment");
	say(right, 10, String(Math.floor(beat) + 1), "plain");
};
