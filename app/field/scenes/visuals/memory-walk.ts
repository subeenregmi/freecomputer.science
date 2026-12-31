import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const GRID_SIDE = 6;
const CELLS_PER_LINE = 3;
const CELL_COUNT = GRID_SIDE * GRID_SIDE;
const STEPS_PER_SECOND = 9;
const COLUMN_WALK_COST = 3;

export const visual: Visual = ({ wide, tall, block, say }, time) => {
	const now = Math.floor((time * STEPS_PER_SECOND) % (CELL_COUNT * 1.6));
	const each = Math.max(Math.floor((wide - 6) / (GRID_SIDE * 2)), 2);
	const high = Math.max(Math.floor((tall - 7) / GRID_SIDE), 1);

	[true, false].forEach((isByRow, side) => {
		const left = side * (each * GRID_SIDE + 6);
		const cost = isByRow ? 1 : COLUMN_WALK_COST;
		const steps = Math.min(Math.floor(now / cost), CELL_COUNT - 1);
		const along = steps % GRID_SIDE;
		const across = Math.floor(steps / GRID_SIDE);
		const spot = isByRow ? { x: along, y: across } : { x: across, y: along };
		const walkColour: CodeColour = isByRow ? "function" : "keyword";

		say(left, 0, isByRow ? "by row" : "by column", walkColour);
		for (let y = 0; y < GRID_SIDE; y++) {
			for (let x = 0; x < GRID_SIDE; x++) {
				const order = isByRow ? y * GRID_SIDE + x : x * GRID_SIDE + y;
				const isLoaded =
					y === spot.y &&
					Math.floor(x / CELLS_PER_LINE) ===
						Math.floor(spot.x / CELLS_PER_LINE);
				const isNow = x === spot.x && y === spot.y;
				const waitingTone = isLoaded ? 0.4 : 0.12;
				const restingTone = order < steps ? 0.7 : waitingTone;

				block(
					left + x * each,
					3 + y * high,
					each - 1,
					Math.max(high - 1, 1),
					isNow ? "string" : walkColour,
					isNow ? 1 : restingTone,
				);
			}
		}
		const misses = isByRow ? Math.floor(steps / CELLS_PER_LINE) + 1 : steps + 1;
		say(left, 4 + GRID_SIDE * high, `${misses} trips`, walkColour);
	});
};
