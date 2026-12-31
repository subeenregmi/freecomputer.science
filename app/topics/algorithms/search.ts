export type Maze = { columns: number; rows: number; walls: Uint8Array };

export type Search = { order: number[]; cost: Int32Array; path: number[] };

export const squareAt = ({ columns }: Maze, x: number, y: number) =>
	y * columns + x;

export const startOf = (maze: Maze) =>
	squareAt(maze, 2, Math.floor(maze.rows / 2));

export const goalOf = (maze: Maze) =>
	squareAt(maze, maze.columns - 3, Math.floor(maze.rows / 2));

export const walledMaze = (columns: number, rows: number) => {
	const maze = { columns, rows, walls: new Uint8Array(columns * rows) };
	const build = (x: number, y: number) => {
		maze.walls[squareAt(maze, x, y)] = 1;
	};

	const middle = Math.floor(columns / 2);
	for (let y = 0; y < rows; y++) {
		if (y > 2) build(Math.floor(columns * 0.32), y);
		if (y < rows - 3) build(Math.floor(columns * 0.68), y);
		if (y > rows * 0.25 && y < rows * 0.75) build(middle, y);
	}
	for (let x = middle - 5; x < middle; x++) {
		build(x, Math.floor(rows * 0.25));
		build(x, Math.floor(rows * 0.75));
	}

	return maze;
};

export const searched = (maze: Maze, weight: number): Search => {
	const { columns, rows, walls } = maze;
	const target = goalOf(maze);
	const cost = new Int32Array(columns * rows).fill(-1);
	const cameFrom = new Int32Array(columns * rows).fill(-1);
	const closed = new Uint8Array(columns * rows);
	const guess = (square: number) =>
		Math.abs((square % columns) - (target % columns)) +
		Math.abs(Math.floor(square / columns) - Math.floor(target / columns));
	const waiting = [{ square: startOf(maze), score: 0 }];
	const order: number[] = [];
	cost[startOf(maze)] = 0;

	while (waiting.length > 0) {
		let best = 0;
		for (let index = 1; index < waiting.length; index++) {
			if (waiting[index].score < waiting[best].score) best = index;
		}
		const [{ square }] = waiting.splice(best, 1);
		if (closed[square]) continue;

		closed[square] = 1;
		order.push(square);
		if (square === target) break;

		const x = square % columns;
		for (const [step, isInside] of [
			[1, x < columns - 1],
			[-1, x > 0],
			[columns, square + columns < columns * rows],
			[-columns, square >= columns],
		] as const) {
			const next = square + step;
			if (!isInside || walls[next] || closed[next]) continue;

			const reached = cost[square] + 1;
			const isWorse = cost[next] >= 0 && cost[next] <= reached;
			if (isWorse) continue;

			cost[next] = reached;
			cameFrom[next] = square;
			waiting.push({ square: next, score: reached + weight * guess(next) });
		}
	}

	const path: number[] = [];
	for (
		let square = target;
		closed[target] && square >= 0;
		square = cameFrom[square]
	) {
		path.unshift(square);
	}

	return { order, cost, path };
};

export const searchName = (weight: number) => {
	if (weight === 0) return "Breadth-first search";
	if (weight <= 1) return "A*";

	return "Greedy search";
};
