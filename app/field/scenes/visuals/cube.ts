import type { CodeColour } from "@/code/highlight.ts";
import { clamped } from "../maths.ts";
import { type Visual, WIDE_PER_TALL } from "../pen.ts";

const turned = (x: number, y: number, z: number, time: number) => {
	const [yaw, pitch] = [time * 0.8, 0.5 + Math.sin(time * 0.5) * 0.25];
	const [ax, az] = [
		x * Math.cos(yaw) - z * Math.sin(yaw),
		x * Math.sin(yaw) + z * Math.cos(yaw),
	];
	return [
		ax,
		y * Math.cos(pitch) - az * Math.sin(pitch),
		y * Math.sin(pitch) + az * Math.cos(pitch),
	];
};

export const visual: Visual = ({ wide, tall, line, dot }, time) => {
	const corners = Array.from({ length: 8 }, (_, corner) =>
		turned(corner & 1 ? 1 : -1, corner & 2 ? 1 : -1, corner & 4 ? 1 : -1, time),
	).map(([x, y, z]) => {
		const size = (tall * 0.95) / (z + 4.2);
		return {
			x: wide / 2 + x * size * WIDE_PER_TALL,
			y: tall / 2 + y * size,
			z,
		};
	});

	const axisColours: Record<number, CodeColour> = {
		1: "type",
		2: "function",
		4: "keyword",
	};

	for (let from = 0; from < 8; from++) {
		for (const bit of [1, 2, 4]) {
			const to = from ^ bit;
			if (to < from) continue;

			const near = (2 - corners[from].z - corners[to].z) / 4;
			line(
				corners[from].x,
				corners[from].y,
				corners[to].x,
				corners[to].y,
				axisColours[bit],
				0.35 + clamped(near) * 0.65,
				near > 0.5 ? "#" : ":",
			);
		}
	}
	for (const { x, y, z } of corners) dot(x, y, "@", "plain", z < 0 ? 1 : 0.5);
};
