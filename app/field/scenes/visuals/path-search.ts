import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const PATH_GRID = { wide: 24, tall: 9 };
const START = "2,4";
const GOAL = { x: 21, y: 6 };
const DIRECTIONS = [
	[1, 0],
	[-1, 0],
	[0, 1],
	[0, -1],
];
const SQUARES_PER_SECOND = 24;
const DONE_PAUSE_STEPS = 60;
const FRESH_STEPS = 6;

const pathWalls = new Set([
	...Array.from({ length: 6 }, (_, y) => `8,${y + 1}`),
	...Array.from({ length: 7 }, (_, y) => `15,${y + 2}`),
	"9,1",
	"10,1",
	"14,8",
]);

const pathSearch = (() => {
	const goalKey = `${GOAL.x},${GOAL.y}`;
	const cost = new Map([[START, 0]]);
	const cameFrom = new Map<string, string>();
	const waiting = [START];
	const seen: string[] = [];
	const scoreOf = (key: string) => {
		const [x, y] = key.split(",").map(Number);
		const distanceLeft = Math.abs(GOAL.x - x) + Math.abs(GOAL.y - y);

		return (cost.get(key) ?? 0) + distanceLeft * 1.01;
	};

	while (waiting.length > 0) {
		waiting.sort((one, other) => scoreOf(one) - scoreOf(other));
		const now = waiting.shift() as string;
		seen.push(now);
		if (now === goalKey) break;

		const [x, y] = now.split(",").map(Number);
		for (const [across, down] of DIRECTIONS) {
			const [nextX, nextY] = [x + across, y + down];
			const next = `${nextX},${nextY}`;
			const isInside =
				nextX >= 0 &&
				nextY >= 0 &&
				nextX < PATH_GRID.wide &&
				nextY < PATH_GRID.tall;
			const isOpen = isInside && !pathWalls.has(next) && !cost.has(next);
			if (!isOpen) continue;

			cost.set(next, (cost.get(now) ?? 0) + 1);
			cameFrom.set(next, now);
			waiting.push(next);
		}
	}

	const path = [goalKey];
	while (cameFrom.has(path[0])) path.unshift(cameFrom.get(path[0]) as string);

	return { seen, path };
})();

export const visual: Visual = ({ wide, tall, block, say }, time) => {
	const { seen, path } = pathSearch;
	const step = Math.floor(
		(time * SQUARES_PER_SECOND) %
			(seen.length + path.length + DONE_PAUSE_STEPS),
	);
	const walked = step - seen.length;
	const each = Math.max(Math.floor(wide / PATH_GRID.wide), 2);
	const high = Math.max(Math.floor((tall - 2) / PATH_GRID.tall), 2);

	const lookOf = (key: string): [CodeColour, number] => {
		if (pathWalls.has(key)) return ["plain", 0.75];

		const isEnd = key === path[0] || key === path[path.length - 1];
		if (isEnd) return ["keyword", 1];

		const onPath = path.indexOf(key);
		const isWalked = onPath >= 0 && onPath < walked;
		if (isWalked) return ["string", 1];

		const place = seen.indexOf(key);
		const isSeen = place >= 0 && place < step;
		if (!isSeen) return ["type", 0.07];

		const isFresh = step - place < FRESH_STEPS;
		return ["type", isFresh ? 0.9 : 0.5];
	};

	for (let y = 0; y < PATH_GRID.tall; y++) {
		for (let x = 0; x < PATH_GRID.wide; x++) {
			block(x * each, y * high, each, high, ...lookOf(`${x},${y}`));
		}
	}

	say(
		0,
		tall - 2,
		walked > 0
			? `${path.length - 1} steps, ${seen.length} squares checked`
			: "guess first, then look",
		walked > 0 ? "string" : "comment",
	);
};
