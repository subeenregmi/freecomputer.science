import { type Visual, WIDE_PER_TALL } from "../pen.ts";

export const visual: Visual = (
	{ wide, tall, ring, line, dot, block, say },
	time,
) => {
	const rows = Math.min(tall - 3, 19);
	const eyeY = rows / 2;
	const down = rows * 0.3;
	const across = down * WIDE_PER_TALL;
	const ball = { x: wide - across - 3, y: eyeY };
	const wall = wide * 0.3;
	const now = Math.floor((time * 5) % (rows + 6));

	ring(ball.x, ball.y, across, down, "o", "type");
	dot(1, eyeY, "@", "plain");
	for (let row = 0; row < rows; row++) {
		const [dx, dy] = [wall - 1, (row - eyeY) * WIDE_PER_TALL];
		const size = Math.hypot(dx, dy);
		const [ux, uy] = [dx / size, dy / size];
		const [ox, oy] = [1 - ball.x, (eyeY - ball.y) * WIDE_PER_TALL];
		const half = ox * ux + oy * uy;
		const inside = half * half - (ox * ox + oy * oy - across * across);
		const reach = inside < 0 ? wide : -half - Math.sqrt(inside);
		const isHit = inside >= 0;

		const isCast = row <= now;
		if (isCast)
			block(wall, row, 2, 1, isHit ? "type" : "comment", isHit ? 1 : 0.3);
		else block(wall, row, 2, 1, "comment", 0.12);
		if (row !== now) continue;

		const end = Math.min(reach, wide / Math.max(ux, 0.1));
		const [toX, toY] = [1 + ux * end, eyeY + (uy * end) / WIDE_PER_TALL];
		line(2, eyeY, toX, toY, "string", 1, ".");
		if (isHit) dot(toX, toY, "X", "keyword");
		say(
			0,
			tall - 2,
			isHit ? "hit: paint the pixel" : "miss: leave it dark",
			isHit ? "type" : "comment",
		);
	}
};
