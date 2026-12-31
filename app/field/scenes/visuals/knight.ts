import type { Visual } from "../pen.ts";

const BOARD_SIDE = 8;
const SQUARE_COUNT = BOARD_SIDE * BOARD_SIDE;
const JUMPS_PER_SECOND = 3;
const DONE_PAUSE_STEPS = 9;

const knightTour = (() => {
	const jumps = [
		[1, 2],
		[2, 1],
		[2, -1],
		[1, -2],
		[-1, -2],
		[-2, -1],
		[-2, 1],
		[-1, 2],
	];
	const visited = new Set<number>();
	const openFrom = (square: number) =>
		jumps
			.map(([across, down]) => [
				(square % BOARD_SIDE) + across,
				Math.floor(square / BOARD_SIDE) + down,
			])
			.filter(([x, y]) => x >= 0 && y >= 0 && x < BOARD_SIDE && y < BOARD_SIDE)
			.map(([x, y]) => y * BOARD_SIDE + x)
			.filter((next) => !visited.has(next));

	const tour = [0];
	visited.add(0);
	while (tour.length < SQUARE_COUNT) {
		const [fewestExits] = openFrom(tour[tour.length - 1]).sort(
			(one, other) => openFrom(one).length - openFrom(other).length,
		);
		if (fewestExits === undefined) break;

		visited.add(fewestExits);
		tour.push(fewestExits);
	}

	return tour;
})();

export const visual: Visual = ({ wide, tall, block, say }, time) => {
	const step =
		Math.floor(time * JUMPS_PER_SECOND) %
		(knightTour.length + DONE_PAUSE_STEPS);
	const now = knightTour[Math.min(step, knightTour.length - 1)];
	const top = Math.floor((tall - BOARD_SIDE * 2) / 2);

	for (let square = 0; square < SQUARE_COUNT; square++) {
		const [x, y] = [square % BOARD_SIDE, Math.floor(square / BOARD_SIDE)];
		const isSeen = knightTour.indexOf(square) <= step;
		const isPale = (x + y) % 2 === 0;
		const seenTone = isPale ? 0.85 : 0.6;
		const unseenTone = isPale ? 0.35 : 0.12;

		block(
			x * 4,
			top + y * 2,
			4,
			2,
			isSeen ? "function" : "plain",
			isSeen ? seenTone : unseenTone,
		);
	}
	block(
		(now % BOARD_SIDE) * 4,
		top + Math.floor(now / BOARD_SIDE) * 2,
		4,
		2,
		"string",
	);

	const left = Math.min(36, wide - 20);
	say(left, top, "a knight", "plain");
	say(left, top + 2, "visits", "plain");
	say(left, top + 4, "every", "plain");
	say(left, top + 6, "square", "plain");
	say(
		left,
		top + 10,
		`${Math.min(step + 1, SQUARE_COUNT)} of ${SQUARE_COUNT}`,
		"string",
	);
};
