import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const CURVE_DOTS = 160;

export const visual: Visual = ({ wide, tall, line, dot, block }, time) => {
	const sway = Math.sin(time * 0.6) * 0.16;
	const handles = [
		[0.06, 0.88],
		[0.2 + sway, 0.08],
		[0.76, 0.02 - sway * 0.6 + 0.1],
		[0.94, 0.84],
	].map(([x, y]) => ({ x: x * wide, y: y * (tall - 1) }));

	const share = eased((1 - Math.cos(time * 0.9)) / 2);
	const between = (points: { x: number; y: number }[], at: number) =>
		points.slice(1).map((point, index) => ({
			x: mixed(points[index].x, point.x, at),
			y: mixed(points[index].y, point.y, at),
		}));
	const pointAt = (at: number) =>
		between(between(between(handles, at), at), at)[0];

	handles.slice(1).forEach((point, index) => {
		line(
			handles[index].x,
			handles[index].y,
			point.x,
			point.y,
			"comment",
			0.6,
			".",
		);
	});
	for (let step = 0; step <= CURVE_DOTS; step++) {
		const at = step / CURVE_DOTS;
		const { x, y } = pointAt(at);
		const isDrawn = at <= share;
		dot(x, y, "#", isDrawn ? "string" : "comment", isDrawn ? 1 : 0.4);
	}

	const first = between(handles, share);
	const second = between(first, share);
	line(first[0].x, first[0].y, first[1].x, first[1].y, "type", 0.9);
	line(first[1].x, first[1].y, first[2].x, first[2].y, "type", 0.9);
	line(second[0].x, second[0].y, second[1].x, second[1].y, "keyword", 1);
	for (const { x, y } of handles) block(x - 1, y, 3, 1, "plain");
	const { x, y } = pointAt(share);
	block(x - 1, y, 3, 2, "string");
};
