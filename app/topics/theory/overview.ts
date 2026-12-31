import { type Machine, TAPE_CELLS } from "./busy-beaver.ts";

export type Row = { shares: (number | null)[]; head: number };

const halved = ({ shares, head }: Row): Row => {
	const middle = Math.floor(shares.length / 2);
	const pairAt = (column: number) => {
		const first = middle + (column - middle) * 2;
		return [shares[first] ?? null, shares[first + 1] ?? null];
	};

	return {
		shares: shares.map((_, column) => {
			const known = pairAt(column).filter((share) => share !== null);
			return known.length === 0
				? null
				: known.reduce((sum, share) => sum + share, 0) / known.length;
		}),
		head: middle + Math.floor((head - middle) / 2),
	};
};

export const createOverview = () => {
	let cellsPerColumn = 1;

	const columnOf = (cell: number, columns: number) =>
		Math.floor((cell - TAPE_CELLS / 2) / cellsPerColumn) +
		Math.floor(columns / 2);

	const overview = {
		history: [] as Row[],
		strip: [] as (number | null)[],
		rowOf: ({ tape, head, least, most }: Machine, columns: number): Row => {
			const isTooWide = () =>
				columnOf(most, columns) >= columns || columnOf(least, columns) < 0;
			while (isTooWide()) {
				cellsPerColumn *= 2;
				overview.history = overview.history.map(halved);
				overview.strip = halved({ shares: overview.strip, head: 0 }).shares;
			}

			const first = TAPE_CELLS / 2 - Math.floor(columns / 2) * cellsPerColumn;
			const shares = Array.from({ length: columns }, (_, column) => {
				const from = first + column * cellsPerColumn;
				if (from + cellsPerColumn <= least || from > most) return null;

				let ones = 0;
				for (let cell = from; cell < from + cellsPerColumn; cell++)
					ones += tape[cell];
				return ones / cellsPerColumn;
			});

			return { shares, head: columnOf(head, columns) };
		},
		reset: () => {
			cellsPerColumn = 1;
			overview.history = [];
		},
	};

	return overview;
};
