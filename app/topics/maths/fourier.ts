import { mixedPoint, type Point } from "@/demo/maths.ts";

const SAMPLES = 220;
export const FULL_TURN = Math.PI * 2;

export type Circle = { speed: number; size: number; start: number };

export const evenly = (points: Point[]) => {
	const closed = [...points, points[0]];
	const lengths = [0];
	for (let index = 1; index < closed.length; index++) {
		const from = closed[index - 1];
		const to = closed[index];
		lengths.push(lengths[index - 1] + Math.hypot(to.x - from.x, to.y - from.y));
	}
	const total = lengths[lengths.length - 1];

	let leg = 1;
	return Array.from({ length: SAMPLES }, (_, index) => {
		const reached = (index / SAMPLES) * total;
		while (lengths[leg] < reached) leg++;
		const share =
			(reached - lengths[leg - 1]) /
			Math.max(lengths[leg] - lengths[leg - 1], 1e-6);

		return mixedPoint(closed[leg - 1], closed[leg], share);
	});
};

export const circlesOf = (points: Point[]): Circle[] =>
	points
		.map((_, index) => {
			const speed = index <= SAMPLES / 2 ? index : index - SAMPLES;
			let across = 0;
			let down = 0;
			points.forEach(({ x, y }, sample) => {
				const angle = (-2 * Math.PI * speed * sample) / SAMPLES;
				across += x * Math.cos(angle) - y * Math.sin(angle);
				down += x * Math.sin(angle) + y * Math.cos(angle);
			});

			return {
				speed,
				size: Math.hypot(across, down) / SAMPLES,
				start: Math.atan2(down, across),
			};
		})
		.sort((first, second) => second.size - first.size);

export const tipOf = (
	circles: Circle[],
	share: number,
	visit?: (centre: Point, circle: Circle) => void,
) => {
	let tip = { x: 0, y: 0 };
	for (const circle of circles) {
		const angle = circle.speed * share * FULL_TURN + circle.start;
		visit?.(tip, circle);
		tip = {
			x: tip.x + Math.cos(angle) * circle.size,
			y: tip.y + Math.sin(angle) * circle.size,
		};
	}

	return tip;
};
