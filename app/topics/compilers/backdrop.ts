import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: " .-|=(;01{#@",
	glsl: `
		float high = 19.0;
		float band = floor(cell.y / high);
		float up = high - 1.0 - mod(cell.y, high);
		float x = cell.x + band * 41.0;
		float speed = 6.0 + mod(band, 2.0) * 2.0;
		float press = 62.0;
		float station = floor(x / press);
		float stage = mod(station + band, 3.0);
		float inStation = mod(x, press);
		float carried = x - t * speed;
		float item = floor(carried / 21.0);
		float part = floor(mod(carried, 21.0));

		if (up == 1.0) return ink(4.0, mod(floor(carried), 6.0) < 1.0 ? 0.6 : 0.1);
		if (up == 0.0) return mod(x, 8.0) < 1.0 ? ink(5.0, 0.2) : vec2(0.0);

		float inMachine = inStation - 44.0;
		bool isMachine = inMachine >= 0.0 && inMachine < 17.0;
		float around = fract((station * press + 52.0 - t * speed) / 21.0);
		float punch = smoothstep(0.75, 0.5, abs(around - 0.35) * 4.0);
		if (isMachine) {
			bool isWall = inMachine == 0.0 || inMachine == 16.0;
			if (up == 14.0) return ink(4.0, 0.4);
			if (up > 14.0) {
				bool isPipe = inMachine > 2.0 && inMachine < 6.0;
				float puff = hash(vec2(cell.x, up - floor(t * 5.0)));
				return isPipe && puff > 0.45 ? ink(1.0, 0.6 * punch) : vec2(0.0);
			}
			if (isWall && up > 7.0) return ink(3.0, 0.4);
			if (up == 8.0 && !isWall) return ink(2.0, 0.3);
			if (up == 11.0 && inMachine > 11.0 && inMachine < 15.0) return ink(10.0, punch);
			if (up == 11.0 && inMachine > 2.0 && inMachine < 9.0) return ink(hash(vec2(inMachine, floor(t * 6.0))) > 0.5 ? 7.0 : 8.0, 0.5);
			float head = 8.0 - floor(punch * 3.0);
			if (up < 8.0 && up >= head && inMachine > 3.0 && inMachine < 13.0) return ink(up == head ? 4.0 : 3.0, 0.4 + punch * 0.6);
		}
		if (part > 12.0 || up < 2.0) return vec2(0.0);

		float after = isMachine && inMachine > 8.0 ? stage + 1.0 : stage;
		float seed = hash(vec2(part + item * 13.0, up));
		if (after < 0.5) return up < 7.0 && seed > 0.2 ? ink(seed > 0.75 ? 9.0 : seed > 0.5 ? 5.0 : 6.0, 0.3) : vec2(0.0);
		if (after < 1.5) {
			float side = abs(part - 6.0);
			if (up == 6.0 && side < 1.0) return ink(10.0, 0.5);
			if (up == 5.0 && side < 4.0) return ink(2.0, 0.3);
			if (up == 4.0 && side > 2.5 && side < 4.5) return ink(10.0, 0.5);
			if (up == 3.0 && side > 1.5 && side < 5.5) return ink(2.0, 0.3);
			return up == 2.0 && (side == 2.0 || side == 5.0) ? ink(10.0, 0.5) : vec2(0.0);
		}
		return up < 4.0 ? ink(seed > 0.5 ? 7.0 : 8.0, 0.65) : vec2(0.0);
	`,
	reveal: `
		return vec3(cell, step(cell.x, progress * view.x * 1.02));
	`,
};
