import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: " .,-~:;=!*#@",
	glsl: `
		float a = t * 0.7 + m.y * 2.4;
		float b = t * 0.38 + m.x * 2.0;
		mat3 tilt = mat3(1.0, 0.0, 0.0, 0.0, cos(a), sin(a), 0.0, -sin(a), cos(a));
		mat3 turn = mat3(cos(b), sin(b), 0.0, -sin(b), cos(b), 0.0, 0.0, 0.0, 1.0);
		mat3 spin = tilt * turn;
		vec3 origin = vec3(0.0, 0.0, -4.4);
		vec3 ray = normalize(vec3(p.x - max(area.x * aspect / area.y - 1.0, 0.0) * 0.27, p.y, 1.35));
		float travelled = 0.0;
		float gap = 1.0;
		vec3 at = origin;
		vec3 ball = spin * vec3(cos(t * 0.9) * 1.75, sin(t * 0.6) * 0.8, sin(t * 0.9) * 1.2);
		float blend = 0.02 + dial * 0.85;
		for (int i = 0; i < 56; i++) {
			at = spin * (origin + ray * travelled);
			float donut = length(vec2(length(at.xy) - 1.0, at.z)) - 0.40;
			float sphere = length(at - ball) - 0.42;
			float mixed = clamp(0.5 + 0.5 * (sphere - donut) / blend, 0.0, 1.0);
			gap = mix(sphere, donut, mixed) - blend * mixed * (1.0 - mixed);
			if (gap < 0.004 || travelled > 9.0) break;
			travelled += gap;
		}
		if (gap > 0.02) {
			if (ray.y < 0.03) return vec2(0.0);
			vec3 ground = origin + ray * (2.05 / ray.y);
			if (ground.z > 26.0) return vec2(0.0);
			vec2 tiles = floor(vec2(ground.x, ground.z + t * 0.9) * 0.8);
			float shade = smoothstep(0.9, 2.1, length(ground.xz * vec2(1.0, 0.8)));
			float haze = smoothstep(26.0, 3.0, ground.z);
			return vec2(mix(0.13, 0.42, mod(tiles.x + tiles.y, 2.0)) * haze * (0.3 + 0.7 * shade), 0.0);
		}
		float toDonut = length(vec2(length(at.xy) - 1.0, at.z)) - 0.40;
		float toSphere = length(at - ball) - 0.42;
		float share = clamp(0.5 + 0.5 * (toSphere - toDonut) / blend, 0.0, 1.0);
		vec3 donutNormal = normalize(at - vec3(normalize(at.xy), 0.0));
		vec3 normal = normalize(mix(normalize(at - ball), donutNormal, share));
		float luminance = dot(normal, spin * normalize(vec3(-0.5, -0.9, -0.8)));
		return vec2(0.2 + 0.8 * max(luminance, 0.0), step(0.93, luminance));
	`,
	reveal: `
		float scale = 1.0 + pow(1.0 - progress, 2.0) * 9.0;
		vec2 centre = view * vec2(0.42, 0.5);
		return vec3(centre + (cell - centre) / scale, 1.0);
	`,
};
