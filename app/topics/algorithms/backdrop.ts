import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: " .:'#+=ox*#@",
	helpers: `
		vec2 wayOut(vec2 room) {
			return hash(room + 0.37) < 0.5 ? vec2(-1.0, 0.0) : vec2(0.0, -1.0);
		}
	`,
	glsl: `
		vec2 size = vec2(6.0, 3.0);
		vec2 room = floor(cell / size);
		vec2 inside = mod(cell, size);
		vec2 way = wayOut(room);
		bool isPost = inside.x < 0.5 && inside.y < 0.5;
		bool isWall = isPost || (inside.x < 0.5 && way.x == 0.0) || (inside.y < 0.5 && way.y == 0.0);
		if (isWall) return ink(2.0, 0.0);
		float level = 0.0;
		float glow = 0.0;
		vec2 rooms = floor(area / size);
		for (int runner = 0; runner < 6; runner++) {
			float n = float(runner);
			float clock = t * 0.115 + n * 0.37;
			float tries = floor(clock);
			float reached = fract(clock) * 74.0;
			vec2 spot = floor(rooms * vec2(0.24 + 0.16 * n, 0.42 + 0.58 * hash(vec2(n, tries))));
			for (float walked = 0.0; walked < 46.0; walked++) {
				if (walked > reached) break;
				if (spot == room) {
					float age = reached - walked;
					bool isHead = age < 1.0;
					level = max(level, isHead ? 10.0 : 6.0);
					glow = max(glow, isHead ? 1.0 : 0.75 * exp(-age * 0.07) * (1.0 - smoothstep(58.0, 74.0, reached)));
					break;
				}
				spot += wayOut(spot);
			}
		}
		if (level > 0.0 && glow < 0.03) level = 1.0;
		return ink(level, glow);
	`,
	reveal: `
		float depth = abs(cell.x - view.x * 0.5) * 0.5 + abs(cell.y - view.y * 0.5);
		return vec3(cell, step(depth + grain * 4.0, progress * (view.x * 0.25 + view.y * 0.5) * 1.15));
	`,
};
