import { fillCells, statusTop, write, writeStatus } from "@/demo/draw.ts";
import { mixed, type Point } from "@/demo/maths.ts";
import type { Demo, Surface } from "@/demo/surface.ts";
import {
	goalOf,
	type Maze,
	type Search,
	searched,
	searchName,
	squareAt,
	startOf,
	walledMaze,
} from "./search.ts";

const SQUARES_PER_SECOND = 170;
const REST_SECONDS = 4;
const PATH_SQUARES_PER_SECOND = SQUARES_PER_SECOND / 2;
const FRESH_SQUARES = 24;
const RIPPLE = ".:-=+*+=-:";
const CLEAR_LABEL = " clear walls ";
const RESTORE_LABEL = " bring walls back ";

const spotOf = ({ columns }: Maze, square: number) =>
	[(square % columns) * 2, Math.floor(square / columns)] as const;

const paintSquare = (
	surface: Surface,
	maze: Maze,
	square: number,
	colour: "white" | "accent",
) => fillCells(surface, ...spotOf(maze, square), 2, colour);

const drawMaze = (surface: Surface, maze: Maze) => {
	for (let square = 0; square < maze.columns * maze.rows; square++) {
		const [column, row] = spotOf(maze, square);
		if (maze.walls[square]) paintSquare(surface, maze, square, "white");
		else surface.put(column + 1, row, ".", "ink", 0.3);
	}
};

const drawChecked = (
	surface: Surface,
	maze: Maze,
	{ order, cost }: Search,
	shown: number,
) => {
	const highest = Math.max(...order.map((square) => cost[square]), 1);

	order.slice(0, shown).forEach((square, index) => {
		const [column, row] = spotOf(maze, square);
		const isFresh =
			shown - index < FRESH_SQUARES && shown < order.length + FRESH_SQUARES;
		const glyph = RIPPLE[cost[square] % RIPPLE.length];
		const near = 1 - cost[square] / highest;
		const alpha = isFresh ? 1 : 0.5 + near * 0.4;
		const colour = isFresh ? "accent" : "ink";

		for (const side of [0, 1]) {
			surface.solid(column + side, row, "ink", 0.08 + near * 0.3);
			surface.put(column + side, row, glyph, colour, alpha);
		}
	});
};

const drawEnds = (surface: Surface, maze: Maze) => {
	const { cell } = surface;

	for (const [square, label] of [
		[startOf(maze), "S"],
		[goalOf(maze), "G"],
	] as const) {
		const [column, row] = spotOf(maze, square);
		for (const side of [-1, 0, 1]) {
			paintSquare(surface, maze, square + side, "white");
		}
		write(
			surface,
			label,
			(column + 1) * cell.width,
			(row + 0.5) * cell.height,
			{ align: "center", colour: "deep" },
		);
	}
};

const drawButton = (surface: Surface, maze: Maze, label: string) => {
	const { cell } = surface;
	const left = maze.columns * 2 - label.length;

	fillCells(surface, left, 0, label.length, "white");
	write(surface, label, left * cell.width, cell.height / 2, { colour: "deep" });
};

export const demo = (): Demo => {
	let maze: Maze = { columns: 0, rows: 0, walls: new Uint8Array(0) };
	let paintingWall = 1;
	let brush: Point | null = null;
	let pull = -1;
	let started = 0;
	let isStale = true;
	let search: Search = { order: [], cost: new Int32Array(0), path: [] };
	let plainCount = 0;
	let squareSize = { width: 16, height: 15 };
	let hasWalls = true;

	const buildWalls = (columns: number, rows: number) => {
		maze = walledMaze(columns, rows);
		hasWalls = true;
		isStale = true;
	};

	const buttonLabel = () => (hasWalls ? CLEAR_LABEL : RESTORE_LABEL);

	const toggleWalls = () => {
		if (!hasWalls) {
			buildWalls(maze.columns, maze.rows);
			return;
		}
		maze.walls.fill(0);
		hasWalls = false;
		isStale = true;
	};

	const paintWalls = (from: Point, to: Point) => {
		const steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y), 1);

		for (let step = 1; step <= steps; step++) {
			const column = Math.round(mixed(from.x, to.x, step / steps));
			const row = Math.round(mixed(from.y, to.y, step / steps));
			const isOnGrid =
				column >= 0 && column < maze.columns && row >= 0 && row < maze.rows;
			if (!isOnGrid) continue;

			const square = squareAt(maze, column, row);
			const isEnd = square === startOf(maze) || square === goalOf(maze);
			if (!isEnd) maze.walls[square] = paintingWall;
		}
	};

	return {
		secondsToFinish: () =>
			search.order.length / SQUARES_PER_SECOND +
			search.path.length / PATH_SQUARES_PER_SECOND +
			0.5,
		press: ({ x, y }, isStart) => {
			const spot = {
				x: Math.floor(x / squareSize.width),
				y: Math.floor(y / squareSize.height),
			};
			const buttonLeft =
				maze.columns * squareSize.width -
				buttonLabel().length * (squareSize.width / 2);
			const isOnButton = spot.y === 0 && x > buttonLeft;
			if (isOnButton && isStart) {
				brush = null;
				toggleWalls();
				return;
			}

			if (isStart) {
				brush = spot;
				paintingWall = maze.walls[squareAt(maze, spot.x, spot.y)] ? 0 : 1;
			}
			if (!brush) return;

			paintWalls(brush, spot);
			brush = spot;
			hasWalls = maze.walls.includes(1);
			isStale = true;
		},
		draw: (surface, { time, value }) => {
			const { cell } = surface;
			const weight = Number(value);
			squareSize = { width: cell.width * 2, height: cell.height };
			const columns = Math.floor(surface.columns / 2);
			const rows = Math.floor(statusTop(surface) / cell.height);
			if (maze.columns !== columns || maze.rows !== rows) {
				buildWalls(columns, rows);
			}
			if (weight !== pull) isStale = true;

			const replayAfter =
				search.order.length / SQUARES_PER_SECOND + REST_SECONDS;
			if (isStale) {
				pull = weight;
				search = searched(maze, weight);
				plainCount = searched(maze, 0).order.length;
				started = time;
				isStale = false;
			} else if (time - started > replayAfter) {
				started = time;
			}

			const { order, path } = search;
			const shown = Math.floor((time - started) * SQUARES_PER_SECOND);
			drawMaze(surface, maze);
			drawChecked(surface, maze, search, shown);

			const walkedSeconds = time - started - order.length / SQUARES_PER_SECOND;
			const walked = walkedSeconds * PATH_SQUARES_PER_SECOND;
			for (const square of path.slice(0, Math.max(walked, 0))) {
				paintSquare(surface, maze, square, "accent");
			}
			drawEnds(surface, maze);
			drawButton(surface, maze, buttonLabel());

			const checked = Math.min(shown, order.length);
			const comparison =
				weight === 0 ? "" : ` Breadth-first checks ${plainCount}.`;
			let ending = `The path is ${path.length - 1} steps.${comparison}`;
			if (path.length === 0) ending = "There is no way through.";
			if (shown < order.length) ending = "";
			writeStatus(
				surface,
				`${searchName(weight)} checked ${checked} squares. ${ending}`,
			);
		},
	};
};
