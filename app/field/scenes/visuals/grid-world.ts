import type { Visual } from "../pen.ts";

const EPISODES: { name: string; path: [number, number][]; end: string }[] = [
	{
		name: "try 1",
		end: "falls in",
		path: [
			[0, 4],
			[0, 3],
			[1, 3],
			[1, 4],
			[2, 4],
			[2, 3],
			[1, 3],
			[1, 2],
			[2, 2],
			[3, 2],
		],
	},
	{
		name: "try 40",
		end: "gets there",
		path: [
			[0, 4],
			[0, 3],
			[0, 2],
			[1, 2],
			[1, 1],
			[0, 1],
			[0, 0],
			[1, 0],
			[2, 0],
			[3, 0],
			[4, 0],
			[5, 0],
			[6, 0],
		],
	},
	{
		name: "try 900",
		end: "the short way",
		path: [
			[0, 4],
			[0, 3],
			[0, 2],
			[0, 1],
			[1, 1],
			[2, 1],
			[3, 1],
			[4, 1],
			[5, 1],
			[6, 1],
			[6, 0],
		],
	},
];

const PITS = ["3,2", "3,3", "4,3"];
const GRID = { wide: 7, tall: 5 };
const GOAL = { x: 6, y: 0 };
const EPISODES_PER_SECOND = 0.24;

export const visual: Visual = ({ wide, tall, block, say }, time) => {
	const beat = (time * EPISODES_PER_SECOND) % EPISODES.length;
	const { name, path, end } = EPISODES[Math.floor(beat)];
	const step = Math.min(Math.floor((beat % 1) * 17), path.length - 1);
	const isOver = step === path.length - 1;
	const each = Math.min(Math.floor(wide / GRID.wide), 9);
	const high = Math.max(Math.floor((tall - 2) / GRID.tall), 3);

	for (let y = 0; y < GRID.tall; y++) {
		for (let x = 0; x < GRID.wide; x++) {
			const isPit = PITS.includes(`${x},${y}`);
			const isGoal = x === GOAL.x && y === GOAL.y;
			const walked = path
				.slice(0, step + 1)
				.some(([px, py]) => px === x && py === y);
			const walkedColour = walked ? "string" : "plain";
			const openColour = isGoal ? "function" : walkedColour;
			const walkedTone = walked ? 0.45 : 0.12;

			block(
				x * each,
				y * high,
				each - 1,
				high - 1,
				isPit ? "keyword" : openColour,
				isPit || isGoal ? 0.8 : walkedTone,
			);
		}
	}

	const [x, y] = path[step];
	block(x * each + each / 2 - 2, y * high + (high - 3) / 2, 3, 2, "plain");
	say(0, tall - 2, name, "plain");
	say(
		18,
		tall - 2,
		isOver ? end : "...",
		end === "falls in" ? "keyword" : "function",
	);
};
