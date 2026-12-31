import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: " .0123456789",
	glsl: `
		vec2 size = vec2(62.0, 11.0);
		float row = floor(cell.y / size.y);
		float x = cell.x + row * 25.0;
		vec2 lock = vec2(floor(x / size.x), row);
		vec2 at = vec2(mod(x, size.x), mod(cell.y, size.y));
		float wheels = 12.0;
		float wheel = floor((at.x - 3.0) / 4.0);
		float inWheel = mod(at.x - 3.0, 4.0);
		float clock = t * (0.07 + hash(lock) * 0.035) + hash(lock + 2.0) * 5.0;
		float phase = fract(clock);
		bool isOpen = phase > 0.82;
		if (at.x < 1.0 || at.x > 54.0 || at.y > 8.5) return vec2(0.0);
		if (at.y == 0.0 || at.y == 8.0 || at.x == 1.0 || at.x == 54.0) return ink(1.0, isOpen ? 1.0 : 0.25);
		if (wheel < 0.0 || wheel >= wheels || inWheel > 1.0) return vec2(0.0);

		float order = floor(hash(vec2(wheel, floor(clock)) + lock) * 9.0) * 0.012 + wheel / wheels * 0.7;
		bool isSet = phase > order + 0.05;
		float secret = floor(hash(vec2(wheel + 20.0, floor(clock)) + lock) * 10.0);
		float spin = isSet ? secret : floor(t * (9.0 + hash(vec2(wheel, 3.0)) * 9.0) + wheel * 3.0);
		float digit = mod(spin + at.y - 4.0, 10.0);
		bool isChosen = at.y == 4.0;
		float closeness = 1.0 - abs(at.y - 4.0) / 4.0;
		if (isSet && !isChosen) return ink(1.0, 0.0);
		float glow = isOpen ? 0.6 + 0.4 * sin(t * 9.0) : isSet ? 0.85 : closeness * 0.3;
		return ink(2.0 + digit, glow);
	`,
	reveal: `
		float loose = pow(1.0 - progress, 1.5);
		vec2 scatter = vec2(hash(cell + 3.0), hash(cell + 8.0)) - 0.5;
		return vec3(cell + scatter * loose * vec2(150.0, 60.0), 1.0);
	`,
};
