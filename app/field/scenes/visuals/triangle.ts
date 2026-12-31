import type { CodeColour } from "@/code/highlight.ts";
import { type Visual, WIDE_PER_TALL } from "../pen.ts";

export const visual: Visual = ({ wide, tall, shaded, line }, time) => {
	const corners = [0, 1, 2].map((corner) => {
		const angle = (corner / 3) * Math.PI * 2 - Math.PI / 2 + time * 0.5;
		return {
			x: wide / 2 + Math.cos(angle) * tall * 0.52 * WIDE_PER_TALL,
			y: tall * 0.52 + Math.sin(angle) * tall * 0.52,
		};
	});

	const [a, b, c] = corners;
	const whole = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y);
	const colours: CodeColour[] = ["keyword", "function", "type"];

	for (let row = 0; row < tall; row++) {
		for (let column = 0; column < wide; column++) {
			const first =
				((b.y - c.y) * (column - c.x) + (c.x - b.x) * (row - c.y)) / whole;
			const second =
				((c.y - a.y) * (column - c.x) + (a.x - c.x) * (row - c.y)) / whole;
			const shares = [first, second, 1 - first - second];
			if (Math.min(...shares) < 0) continue;

			const most = Math.max(...shares);
			shaded(column, row, 0.3 + most * 0.7, colours[shares.indexOf(most)]);
		}
	}
	corners.forEach((corner, index) => {
		const next = corners[(index + 1) % 3];
		line(corner.x, corner.y, next.x, next.y, "plain", 0.8, ".");
	});
};
