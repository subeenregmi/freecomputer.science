import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: " .,'\"-=+*x#@",
	helpers: `
		float loss(vec2 w, float t) {
			float bowl = dot(w, w) * 0.28;
			float hills = 0.30 * sin(w.x * 4.1 + t * 0.12) * cos(w.y * 5.3 - t * 0.09);
			float ripple = 0.12 * sin(w.x * 7.0 - w.y * 6.0 + t * 0.15);
			return clamp(0.42 + bowl + hills + ripple, 0.0, 1.6);
		}
	`,
	glsl: `
		float height = loss(p, t);
		float contour = fract(height * min(area.y * 0.14, 9.0));
		float line = smoothstep(0.20, 0.0, min(contour, 1.0 - contour));
		float trail = 0.0;
		float hiker = 0.0;
		for (int walker = 0; walker < 4; walker++) {
			float n = float(walker);
			float clock = t * 0.085 + n * 0.29;
			float reached = fract(clock) * 46.0;
			vec2 start = vec2(hash(vec2(n, floor(clock))), hash(vec2(floor(clock), n + 5.0)));
			vec2 w = (start - 0.5) * vec2(area.x * aspect / area.y, 1.0) * 0.94;
			float fade = smoothstep(46.0, 41.0, reached);
			for (float stepped = 0.0; stepped < 30.0; stepped++) {
				if (stepped > reached) break;
				vec2 e = vec2(0.01, 0.0);
				vec2 slope = vec2(loss(w + e.xy, t) - loss(w - e.xy, t), loss(w + e.yx, t) - loss(w - e.yx, t)) / 0.02;
				vec2 next = w - slope * 0.036;
				trail = max(trail, smoothstep(0.013, 0.006, segment(p, w, next)) * fade);
				w = next;
			}
			hiker = max(hiker, smoothstep(0.030, 0.018, length(p - w)) * fade);
		}
		return vec2(max(line * (0.35 + 0.4 * (1.0 - height)), max(trail * 0.8, hiker)), max(trail * 0.7, hiker));
	`,
	reveal: `
		float error = pow(1.0 - progress, 1.4) * 60.0;
		vec2 drift = vec2(noise(cell * 0.045 + 3.0), noise(cell * 0.06 + 20.0)) - 0.5;
		return vec3(cell + drift * error * vec2(2.4, 1.2), 1.0);
	`,
};
