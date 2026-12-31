import { type Visual, WIDE_PER_TALL } from "../pen.ts";

const TUBE_STEP = 0.09;
const RING_STEP = 0.035;

export const visual: Visual = ({ wide, tall, shaded }, time) => {
	const [cosA, sinA] = [Math.cos(time), Math.sin(time)];
	const [cosB, sinB] = [Math.cos(time * 0.5), Math.sin(time * 0.5)];
	const nearest = new Float32Array(wide * tall);

	for (let around = 0; around < Math.PI * 2; around += TUBE_STEP) {
		const [cosT, sinT] = [Math.cos(around), Math.sin(around)];
		for (let along = 0; along < Math.PI * 2; along += RING_STEP) {
			const [cosP, sinP] = [Math.cos(along), Math.sin(along)];
			const [across, up] = [2 + cosT, sinT];
			const x = across * (cosB * cosP + sinA * sinB * sinP) - up * cosA * sinB;
			const y = across * (sinB * cosP - sinA * cosB * sinP) + up * cosA * cosB;

			const near = 1 / (cosA * across * sinP + up * sinA + 5);
			const column = Math.floor(
				wide / 2 + tall * 0.82 * WIDE_PER_TALL * near * x,
			);
			const row = Math.floor(tall / 2 - tall * 0.82 * near * y);

			const spot = row * wide + column;
			const isSeen =
				column >= 0 &&
				column < wide &&
				row >= 0 &&
				row < tall &&
				near > nearest[spot];
			if (!isSeen) continue;

			nearest[spot] = near;
			const light =
				cosP * cosT * sinB -
				cosA * cosT * sinP -
				sinA * sinT +
				cosB * (cosA * sinT - cosT * sinA * sinP);
			shaded(
				column,
				row,
				0.12 + Math.max(light, 0) * 0.62,
				light > 0.95 ? "plain" : "string",
			);
		}
	}
};
