import { type Visual, WIDE_PER_TALL } from "../pen.ts";

const FLOOR_Y = -1;
const EYE_Y = 0.25;
const EYE_Z = -3.4;
const LENS_DEPTH = 2.6;
const FURTHEST_FLOOR = 14;

type Ray = [number, number, number];

const distanceToSphere = ([ox, oy, oz]: Ray, [dx, dy, dz]: Ray): number => {
	const half = ox * dx + oy * dy + oz * dz;
	const inside = half * half - (ox * ox + oy * oy + oz * oz - 1);

	return inside < 0 ? -1 : -half - Math.sqrt(inside);
};

export const visual: Visual = ({ wide, tall, shaded }, time) => {
	const light = {
		x: Math.cos(time * 0.8),
		y: 0.75,
		z: -Math.abs(Math.sin(time * 0.8)) - 0.35,
	};
	const size = Math.hypot(light.x, light.y, light.z);
	const sun: Ray = [light.x / size, light.y / size, light.z / size];

	for (let row = 0; row < tall; row++) {
		for (let column = 0; column < wide; column++) {
			const across = (column - wide / 2) / WIDE_PER_TALL / (tall / 2);
			const down = 0.12 - (row - tall / 2) / (tall / 2);
			const far = Math.hypot(across, down, LENS_DEPTH);
			const [dx, dy, dz] = [across / far, down / far - 0.06, LENS_DEPTH / far];
			const near = distanceToSphere([0, EYE_Y, EYE_Z], [dx, dy, dz]);

			if (near > 0) {
				const [x, y, z] = [dx * near, EYE_Y + dy * near, EYE_Z + dz * near];
				const bright = Math.max(x * sun[0] + y * sun[1] + z * sun[2], 0);
				const shine = bright ** 18;
				shaded(
					column,
					row,
					0.14 + bright * 0.75 + shine * 0.4,
					shine > 0.45 ? "plain" : "type",
				);
				continue;
			}

			const reach = (FLOOR_Y - EYE_Y) / dy;
			const isSky = dy >= 0 || reach > FURTHEST_FLOOR;
			if (isSky) continue;

			const [x, z] = [dx * reach, EYE_Z + dz * reach];
			const isShadow = distanceToSphere([x, FLOOR_Y, z], sun) > 0;
			const isPale = (Math.floor(x * 1.3) + Math.floor(z * 1.3)) % 2 === 0;
			const tileLight = isPale ? 0.62 : 0.3;
			shaded(column, row, isShadow ? 0.1 : tileLight, "string");
		}
	}
};
