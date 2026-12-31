import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: " .'-_|=#+#=@",
	glsl: `
		float high = 27.0;
		float band = floor(cell.y / high);
		float down = mod(cell.y, high);
		float span = 52.0;
		float x = cell.x + band * 23.0;
		float pole = mod(x, span);
		float hill = 21.0 + floor(noise(vec2(x * 0.03, band * 9.0)) * 6.0);
		if (down >= hill) return ink(down == hill ? 4.0 : step(0.7, hash(cell)), down == hill ? 0.25 : 0.0);

		float gap = pole / span;
		float sag = 4.0 * gap * (1.0 - gap);
		for (float wire = 0.0; wire < 3.0; wire++) {
			float hang = 3.0 + wire * 3.0 + sag * (3.4 + wire * 0.5);
			float away = down - hang;
			if (abs(away) > 0.5) continue;
			float way = mod(wire + band, 2.0) * 2.0 - 1.0;
			float run = fract((x + way * t * (24.0 + wire * 9.0)) / 118.0 + hash(vec2(wire, band)));
			float along = way > 0.0 ? run : 1.0 - run;
			bool isCarried = hash(vec2(floor((x + way * t * (24.0 + wire * 9.0)) / 118.0 + hash(vec2(wire, band))), wire)) > 0.2;
			if (isCarried && along < 0.045) return ink(7.0, 1.0);
			if (isCarried && along < 0.2) return ink(6.0, 0.8 * (1.0 - along * 5.0));
			return ink(away < -0.17 ? 4.0 : away > 0.17 ? 2.0 : 3.0, 0.1);
		}
		if (pole < 1.0 && down > 1.0) return ink(5.0, 0.35);
		bool isArm = (pole < 4.0 || pole > span - 4.0) && mod(down - 3.0, 3.0) == 0.0 && down < 10.0;
		if (isArm) return ink(6.0, 0.3);
		vec2 house = vec2(pole - 22.0 - floor(hash(vec2(floor(x / span), band)) * 9.0), hill - down);
		if (house.x >= 0.0 && house.x < 9.0 && house.y > 0.0 && house.y < 5.0 && hill > 21.5) {
			if (house.y == 4.0) return house.x > 0.0 && house.x < 8.0 ? ink(4.0, 0.4) : vec2(0.0);
			if (house.x == 0.0 || house.x == 8.0) return ink(5.0, 0.3);
			bool isWindow = house.y == 2.0 && mod(house.x, 3.0) > 0.5;
			return isWindow ? ink(7.0, 0.4 + 0.5 * step(0.4, hash(vec2(floor(x / span), floor(t * 0.4))))) : vec2(0.0);
		}
		return hash(cell + 2.0) > 0.992 ? ink(1.0, 0.3) : vec2(0.0);
	`,
	reveal: `
		float late = hash(vec2(cell.y, 5.0)) * 0.55;
		float left = pow(1.0 - clamp((progress - late) / 0.45, 0.0, 1.0), 2.0);
		return vec3(cell + vec2(left * view.x, 0.0), 1.0);
	`,
};
