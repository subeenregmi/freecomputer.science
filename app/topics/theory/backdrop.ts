import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: " ..··0011011",
	glsl: `
		float generation = cell.y + floor(t * 7.0);
		float band = floor(generation / 64.0);
		int n = int(mod(generation, 64.0));
		float spacing = 128.0;
		float seed = floor(area.x * 0.62) + band * 47.0;
		int x = int(mod(floor(cell.x) - seed + spacing * 0.5, spacing) - spacing * 0.5);
		bool outside = abs(x) > n || ((n + x) & 1) == 1;
		if (outside) return vec2(0.10 * step(0.82, hash(vec2(cell.x, generation))), 0.0);
		int k = (n + x) / 2;
		float alive = (k & (n - k)) == 0 ? 1.0 : 0.0;
		return vec2(alive * (0.55 + 0.45 * hash(vec2(cell.x, generation))), 0.0);
	`,
	reveal: `
		return vec3(cell, step(cell.y / view.y + grain * 0.06, progress * 1.1));
	`,
};
