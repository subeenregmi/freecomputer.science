import { type Visual, WIDE_PER_TALL } from "../pen.ts";

const TRAIL_DOTS = 460;
const TURN_SPEED = 0.75;
const SPEEDS_AND_RADII = [
	[1, 0.5],
	[-3, 0.23],
	[5, 0.15],
	[-7, 0.08],
];

export const visual: Visual = (
	{ wide, tall, ring, line, dot, block },
	time,
) => {
	const size = Math.min(tall / 2 - 1, wide / WIDE_PER_TALL / 2 - 1);
	const [middleX, middleY] = [wide / 2, tall / 2];

	const tipAt = (angle: number, count: number) =>
		SPEEDS_AND_RADII.slice(0, count).reduce(
			(spot, [speed, radius]) => ({
				x: spot.x + Math.cos(angle * speed) * radius * size * WIDE_PER_TALL,
				y: spot.y + Math.sin(angle * speed) * radius * size,
			}),
			{ x: middleX, y: middleY },
		);

	const now = time * TURN_SPEED;

	for (let step = 0; step < TRAIL_DOTS; step++) {
		const angle = now - (step / TRAIL_DOTS) * Math.PI * 2;
		const { x, y } = tipAt(angle, SPEEDS_AND_RADII.length);
		dot(x, y, "#", "string", 1 - (step / TRAIL_DOTS) * 0.75);
	}

	SPEEDS_AND_RADII.forEach(([, radius], index) => {
		const centre = tipAt(now, index);
		const tip = tipAt(now, index + 1);
		ring(
			centre.x,
			centre.y,
			radius * size * WIDE_PER_TALL,
			radius * size,
			".",
			"type",
			0.55,
		);
		line(centre.x, centre.y, tip.x, tip.y, "keyword");
	});

	const { x, y } = tipAt(now, SPEEDS_AND_RADII.length);
	block(x - 1, y, 3, 2, "plain");
};
