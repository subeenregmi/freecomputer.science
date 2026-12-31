import { mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const STEPS_PER_SECOND = 34;
const LOOP_STEPS = 330;
const TRAIL_STEPS = 26;

const heightAt = (x: number) =>
	0.5 +
	0.9 * (x - 0.66) ** 2 * 1.9 -
	0.16 * Math.exp(-((x - 0.3) ** 2) / 0.004) -
	0.32 * Math.exp(-((x - 0.7) ** 2) / 0.012);

const descentPath = (() => {
	const path: number[] = [];
	let [at, speed] = [0.04, 0];
	const slopeAt = (x: number) =>
		(heightAt(x + 0.002) - heightAt(x - 0.002)) / 0.004;

	for (let step = 0; step < 220; step++) {
		speed = speed * 0.94 - slopeAt(at) * 0.00115;
		at = Math.min(Math.max(at + speed, 0.02), 0.98);
		path.push(at);
	}

	return path;
})();

const heights = Array.from({ length: 100 }, (_, index) =>
	heightAt(index / 100),
);

const LOWEST = Math.min(...heights);

const HIGHEST = Math.max(...heights);

export const visual: Visual = ({ wide, tall, dot, block, say }, time) => {
	const step = Math.min(
		Math.floor((time * STEPS_PER_SECOND) % LOOP_STEPS),
		descentPath.length - 1,
	);
	const rowOf = (x: number) =>
		mixed(tall - 4, 2, (heightAt(x) - LOWEST) / (HIGHEST - LOWEST));

	for (let column = 0; column < wide; column++) {
		const top = Math.round(rowOf(column / wide));
		dot(column, top, "#", "type");
		for (let row = top + 1; row < tall - 2; row++)
			dot(column, row, ":", "type", 0.25);
	}
	for (const past of descentPath.slice(Math.max(step - TRAIL_STEPS, 0), step)) {
		dot(past * wide, rowOf(past) - 1, ".", "string", 0.8);
	}
	const at = descentPath[step];
	block(at * wide - 1, rowOf(at) - 2, 4, 2, "string");
	say(0, tall - 2, `loss ${heightAt(at).toFixed(2)}`, "keyword");
	say(wide - 20, tall - 2, "downhill", "comment");
};
