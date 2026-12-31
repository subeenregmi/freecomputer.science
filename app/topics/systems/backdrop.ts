import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: " .:|_=#+%#@@",
	glsl: `
		float high = 28.0;
		float band = floor(cell.y / high);
		float up = high - 1.0 - mod(cell.y, high);
		float street = cell.x + band * 37.0;
		float lot = floor(street / 12.0);
		float x = mod(street, 12.0);
		vec2 plot = vec2(lot, band);
		float clock = t * (0.045 + hash(plot + 2.0) * 0.05) + hash(plot) * 7.0;
		float built = floor(clock);
		float life = fract(clock);
		float floors = 4.0 + floor(hash(plot + built * 3.1) * 9.0);
		float tall = floor(floors * 2.0 * smoothstep(0.0, 0.16, life) * smoothstep(1.0, 0.93, life));
		float wide = 7.0 + floor(hash(plot + 5.0) * 4.0);

		if (up < 0.5) {
			float road = band + 3.0;
			float way = mod(band, 2.0) * 2.0 - 1.0;
			float car = fract((cell.x + way * t * 15.0) / (41.0 + hash(vec2(road, 1.0)) * 20.0));
			return car < 0.07 ? ink(6.0, 1.0) : car < 0.16 && way < 0.0 ? ink(5.0, 0.3) : ink(4.0, 0.1);
		}
		if (x < wide && up <= tall) {
			bool isBusy = life > 0.16 && life < 0.93;
			if (up == tall) return ink(4.0, 0.35);
			if (x == 0.0 || x == wide - 1.0) return ink(3.0, 0.15);
			bool isPane = mod(x, 3.0) != 0.0 && mod(up, 2.0) == 1.0;
			if (!isPane) return vec2(0.0);
			vec2 pane = vec2(floor(x / 3.0) + lot * 5.0, up + band * 50.0);
			float lit = hash(pane + floor(t * (0.25 + hash(pane) * 0.9) + hash(pane + 4.0)));
			return isBusy && lit > 0.52 ? ink(6.0, 0.35 + lit * 0.5) : ink(1.0, 0.0);
		}
		bool isMast = x == floor(wide * 0.5) && up > tall && up < tall + 4.0 && floors > 8.0 && life > 0.16 && life < 0.93;
		if (isMast) return up > tall + 2.5 ? ink(7.0, step(0.5, fract(t * 0.8 + hash(plot)))) : ink(3.0, 0.1);
		bool isCrane = life < 0.16 && up == tall + 2.0 && x < wide + 2.0;
		if (isCrane) return ink(5.0, 0.5);
		float star = hash(vec2(cell.x, cell.y));
		return star > 0.988 ? ink(1.0, 0.5 + 0.5 * sin(t * 2.0 + star * 900.0)) : vec2(0.0);
	`,
	reveal: `
		return vec3(cell, step(hash(floor(cell / vec2(18.0, 4.0))), progress * 1.05));
	`,
};
