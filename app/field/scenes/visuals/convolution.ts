import { clamped } from "../maths.ts";
import type { Visual } from "../pen.ts";

const PICTURE_SIDE = 10;
const OUTPUT_SIDE = PICTURE_SIDE - 2;
const OUTPUT_COUNT = OUTPUT_SIDE * OUTPUT_SIDE;
const NEIGHBOURS = [0, 1, 2, 3, 5, 6, 7, 8];
const CELLS_PER_SECOND = 15;
const DONE_PAUSE_CELLS = 25;

const pictureAt = (x: number, y: number) => {
	const isRoof = y >= 1 && y <= 4 && Math.abs(x - 4.5) <= y;
	const isWall = y > 4 && y < 9 && x >= 1 && x <= 8;
	const isDoor = y > 6 && x >= 4 && x <= 5;
	return isRoof || (isWall && !isDoor) ? 1 : 0;
};

export const visual: Visual = ({ wide, tall, block, frame, say }, time) => {
	const now = Math.floor(
		(time * CELLS_PER_SECOND) % (OUTPUT_COUNT + DONE_PAUSE_CELLS),
	);
	const each = Math.max(Math.floor(Math.min((wide - 6) / 18, 4)), 2);
	const last = Math.min(now, OUTPUT_COUNT - 1);
	const windowX = last % OUTPUT_SIDE;
	const windowY = Math.floor(last / OUTPUT_SIDE);
	const right = wide - OUTPUT_SIDE * each;

	for (let y = 0; y < PICTURE_SIDE; y++) {
		for (let x = 0; x < PICTURE_SIDE; x++) {
			block(x * each, y * 2, each, 2, "type", pictureAt(x, y) ? 0.8 : 0.12);
		}
	}

	frame(windowX * each, windowY * 2, each * 3, 6, "string");
	for (let place = 0; place < Math.min(now, OUTPUT_COUNT); place++) {
		const [x, y] = [place % OUTPUT_SIDE, Math.floor(place / OUTPUT_SIDE)];
		const sum = Math.abs(
			8 * pictureAt(x + 1, y + 1) -
				NEIGHBOURS.reduce(
					(total, near) =>
						total + pictureAt(x + (near % 3), y + Math.floor(near / 3)),
					0,
				),
		);
		block(
			right + x * each,
			2 + y * 2,
			each,
			2,
			"function",
			0.1 + clamped(sum / 5) * 0.9,
		);
	}

	if (tall > 21) say(0, tall - 2, "3 x 3 numbers find the edges", "comment");
};
