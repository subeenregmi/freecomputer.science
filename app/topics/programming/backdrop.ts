import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: " .-=+<>/;{#@",
	glsl: `
		vec2 size = vec2(64.0, 20.0);
		vec2 page = floor((cell + vec2(floor(mod(floor(cell.y / size.y), 2.0) * 29.0), 0.0)) / size);
		vec2 at = vec2(mod(cell.x + floor(mod(page.y, 2.0) * 29.0), size.x), mod(cell.y, size.y));
		float clock = t * 0.075 + hash(page) * 5.0;
		float draft = floor(clock);
		float phase = fract(clock);
		vec2 key = vec2(at.y + page.y * 31.0, page.x * 7.0 + draft * 3.0);
		float lines = 17.0;
		if (at.y >= lines) return vec2(0.0);

		float indent = 4.0 * floor(3.2 * abs(sin(at.y * 0.55 + hash(page + draft) * 6.0)));
		float length = 9.0 + floor(hash(key) * 28.0);
		if (hash(key + 4.0) < 0.14) length = 1.0;
		float column = at.x - indent;
		float typed = phase / 0.52 * lines;
		float shownTo = at.y < floor(typed) ? length : at.y == floor(typed) ? floor(fract(typed) * length) : -1.0;
		bool isCursor = column == shownTo && at.y == floor(typed) && phase < 0.52;
		if (isCursor) return ink(10.0, 1.0);
		if (column < 0.0 || column >= shownTo) return vec2(0.0);

		float word = floor((column + hash(key + 1.0) * 5.0) / (3.0 + floor(hash(key + 2.0) * 4.0)));
		bool isGap = hash(vec2(word, key.x) + column * 0.0) < 0.12 || mod(column + floor(hash(key + 1.0) * 5.0), 6.0) == 5.0;
		float run = (phase - 0.58) / 0.34 * lines;
		float glow = phase > 0.58 && phase < 0.93 ? exp(-abs(at.y - run) * 1.1) * step(at.y, run + 0.6) : 0.0;
		float fade = smoothstep(1.0, 0.95, phase);
		if (isGap) return vec2(0.0);
		return ink((2.0 + floor(hash(vec2(word, key.x)) * 7.0)) * step(hash(cell), fade), max(glow, 0.12));
	`,
	reveal: `
		float row = floor(cell.y / 3.0);
		return vec3(cell, step(cell.x + hash(vec2(row, 2.0)) * view.x * 0.35, progress * view.x * 1.38));
	`,
};
