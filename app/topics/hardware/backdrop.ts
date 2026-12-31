import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: ' .-|+"=o##%@',
	glsl: `
		vec2 size = vec2(34.0, 13.0);
		vec2 tile = floor(cell / size);
		vec2 at = mod(cell, size);
		bool isChip = hash(tile + 3.0) < 0.55;
		float beat = fract(t * 0.35 - (tile.x + tile.y) * 0.17 + hash(tile) * 0.1);
		float work = smoothstep(0.0, 0.08, beat) * smoothstep(0.55, 0.2, beat);
		vec2 middle = vec2(17.0, 6.0);
		if (isChip && at.x >= 7.0 && at.x <= 27.0 && at.y >= 2.0 && at.y <= 10.0) {
			bool isSide = at.x == 7.0 || at.x == 27.0;
			bool isEdge = at.y == 2.0 || at.y == 10.0;
			if (isEdge) return ink(isSide ? 4.0 : mod(at.x, 4.0) < 1.0 ? 5.0 : 2.0, 0.25 + work * 0.6);
			if (isSide) return ink(3.0, 0.25 + work * 0.6);
			if (at.x > 10.0 && at.x < 24.0 && at.y > 3.0 && at.y < 9.0) {
				float bit = step(0.5, hash(at + floor(t * 7.0) * step(0.1, work)));
				return ink(bit > 0.5 ? 8.0 : 1.0, work);
			}
			return vec2(0.0);
		}
		bool east = hash(tile + vec2(0.5, 0.0)) < 0.72;
		bool west = hash(tile + vec2(-0.5, 0.0)) < 0.72;
		bool south = hash(tile + vec2(0.0, 0.25)) < 0.66;
		bool north = hash(tile + vec2(0.0, -0.75)) < 0.66;
		bool isAcross = at.y == middle.y && ((at.x >= middle.x && east) || (at.x <= middle.x && west));
		bool isDown = at.x == middle.x && ((at.y >= middle.y && south) || (at.y <= middle.y && north));
		float level = 0.0;
		float glow = 0.0;
		if (isAcross) {
			level = 2.0;
			glow = smoothstep(0.86, 1.0, fract((cell.x - t * 26.0) / 68.0 + hash(vec2(tile.y, 2.0))));
		}
		if (isDown) {
			level = isAcross ? 4.0 : 3.0;
			glow = max(glow, smoothstep(0.82, 1.0, fract((cell.y - t * 13.0) / 39.0 + hash(vec2(tile.x, 5.0)))));
		}
		if (glow > 0.55) level = 7.0;
		if (level == 0.0 && hash(cell) > 0.985) level = 1.0;
		return ink(level, glow);
	`,
	reveal: `
		float way = mod(floor(cell.y), 2.0) * 2.0 - 1.0;
		return vec3(cell + vec2(way * pow(1.0 - progress, 2.0) * view.x, 0.0), 1.0);
	`,
};
