import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: " .:|_#=+oO0@",
	glsl: `
		float high = 11.0;
		float shelf = floor(cell.y / high);
		float up = high - 1.0 - mod(cell.y, high);
		float x = cell.x + shelf * 2.0;
		float book = floor(x / 3.0);
		float side = mod(x, 3.0);
		float count = 128.0;
		float place = mod(book, count);
		vec2 key = vec2(book, shelf);
		if (up == 0.0) return ink(6.0, 0.2);

		float clock = t * 0.13 + hash(vec2(shelf, 3.0)) * 4.0;
		float phase = fract(clock);
		float target = 6.0 + floor(hash(vec2(floor(clock), shelf)) * 52.0);
		float looks = min(floor(phase * 10.0), 7.0);
		float range = count / exp2(looks);
		float from = floor(target / range) * range;
		bool isIn = place >= from && place < from + range;
		bool isFound = looks > 6.5 && place == target;
		float lift = isFound ? floor(3.0 * smoothstep(0.7, 0.8, phase) * smoothstep(1.0, 0.95, phase)) : 0.0;

		float tall = 4.0 + floor(hash(key) * 4.0);
		float height = up - lift;
		if (height < 1.0 || height > tall) return vec2(0.0);
		float glow = isFound ? 1.0 : isIn ? 0.16 + looks * 0.09 : 0.0;
		if (height == tall) return side < 2.0 ? ink(4.0, glow) : vec2(0.0);
		if (side == 0.0) return ink(3.0, glow);
		if (side == 2.0) return hash(key + vec2(1.0, 0.0)) > 0.2 ? vec2(0.0) : ink(1.0, 0.0);
		float cover = hash(key + 7.0);
		bool isLabel = height == 2.0 || height == tall - 1.0;
		return ink(isFound ? 5.0 : isLabel ? 7.0 : cover > 0.55 ? 2.0 : cover > 0.25 ? 1.0 : 5.0, glow);
	`,
	reveal: `
		float turn = fract(floor(cell.y) * 0.375);
		return vec3(cell, step(turn + cell.x / view.x * 0.25, progress * 1.3));
	`,
};
