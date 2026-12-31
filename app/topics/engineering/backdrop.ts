import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: " .:+=ox*#O#@",
	glsl: `
		vec2 at = cell * vec2(aspect, 1.0);
		float pitch = 31.0;
		vec2 place = floor(at / pitch);
		vec2 away = at - (place + 0.5) * pitch;
		float turns = mod(place.x + place.y, 2.0) * 2.0 - 1.0;
		float teeth = 16.0;
		float angle = atan(away.y, away.x) - turns * t * 0.24 + (turns > 0.0 ? 3.14159 / teeth : 0.0);
		float far = length(away);
		float tooth = smoothstep(-0.3, 0.3, sin(angle * teeth));
		float rim = pitch * 0.5 - 1.3 + tooth * 2.5;
		float kind = hash(place + 11.0);
		float hole = pitch * (kind > 0.6 ? 0.31 : 0.36);
		if (far > rim || kind < 0.22) return hash(cell) > 0.985 ? ink(1.0, 0.0) : vec2(0.0);

		float mesh = max(abs(away.x), abs(away.y)) / (pitch * 0.5);
		float light = 0.5 + 0.5 * dot(normalize(away), normalize(vec2(-0.6, -0.8)));
		if (far > rim - 1.0) return ink(6.0, light * 0.35 + smoothstep(0.94, 1.05, mesh) * 0.45);
		if (far > hole) return ink(far < hole + 0.9 ? 4.0 : 1.0 + step(0.6, light), 0.0);
		if (far < 1.3) return vec2(0.0);
		if (far < 3.1) return ink(6.0, light * 0.35);
		float arms = kind > 0.6 ? 5.0 : 4.0;
		float arm = abs(sin(angle * arms * 0.5)) * far;
		return arm < 1.1 ? ink(2.0, light * 0.2) : vec2(0.0);
	`,
	reveal: `
		float lane = floor(cell.x / 13.0);
		return vec3(cell, step(cell.y / view.y * 0.6 + hash(vec2(lane, 4.0)) * 0.45, progress * 1.1));
	`,
};
