import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: " .'-_|o+=oO@",
	helpers: `
		float harmonics(float angle, float terms) {
			float sum = 0.0;
			for (float n = 0.0; n < terms; n++) sum -= sin(angle * (n * 2.0 + 1.0)) / (n * 2.0 + 1.0);
			return sum * 0.86;
		}
	`,
	glsl: `
		float high = 26.0;
		float band = floor(cell.y / high);
		vec2 at = vec2(mod(cell.x + band * 67.0, 168.0), mod(cell.y, high) - 13.0);
		float terms = 1.0 + mod(band, 3.0);
		float angle = t * 1.1 + band * 1.7;
		vec2 round = vec2(at.x - 19.0, at.y);
		float level = 0.0;
		float glow = 0.0;
		if (at.x > 38.0 && at.x < 162.0) {
			float here = harmonics(angle - (at.x - 38.0) * 0.085, terms) * 9.0;
			float next = harmonics(angle - (at.x - 37.0) * 0.085, terms) * 9.0;
			float away = at.y - here;
			bool isSteep = at.y > min(here, next) + 0.5 && at.y < max(here, next) - 0.5;
			if (isSteep) level = 5.0;
			else if (abs(away) <= 0.5) level = away < -0.17 ? 4.0 : away > 0.17 ? 2.0 : 3.0;
			glow = level > 0.0 ? 1.0 - (at.x - 38.0) / 150.0 : 0.0;
			if (level == 0.0 && at.y == 0.0) level = mod(at.x, 3.0) < 1.0 ? 1.0 : 0.0;
			return ink(level, glow);
		}
		vec2 centre = vec2(0.0);
		for (float n = 0.0; n < terms; n++) {
			float turn = n * 2.0 + 1.0;
			float size = 9.0 * 0.86 / turn;
			vec2 tip = centre + vec2(cos(angle * turn), -sin(angle * turn)) * size;
			vec2 square = vec2(aspect, 1.0);
			float ring = abs(length(round * square - centre) - size);
			if (ring < 0.42) level = max(level, 1.0);
			if (segment(round * square, centre, tip) < 0.42) { level = 7.0; glow = 0.7; }
			centre = tip;
		}
		if (length(round * vec2(aspect, 1.0) - centre) < 0.8) return ink(10.0, 1.0);
		if (level == 0.0 && at.x > 19.0 + centre.x / aspect && at.y == floor(centre.y + 0.5)) return ink(1.0, 0.5);
		return ink(level, glow);
	`,
	reveal: `
		float loose = pow(1.0 - progress, 1.6);
		return vec3(cell + vec2(0.0, sin(cell.x * 0.07 + progress * 9.0) * loose * 30.0), step(grain, progress * 1.6));
	`,
};
