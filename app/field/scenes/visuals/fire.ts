import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const FLAMES: [number, CodeColour][] = [
	[0.86, "plain"],
	[0.62, "string"],
	[0.36, "parameter"],
	[0.14, "keyword"],
	[0.03, "comment"],
];

const FLAME_STEP = 1 / 26;
const RESTART_GAP_SECONDS = 2;
const WARM_UP_SECONDS = 1.9;

let flames = { wide: 0, tall: 0, heat: new Float32Array(0), at: 0 };

export const visual: Visual = ({ wide, tall, shaded }, time) => {
	const isNew =
		flames.wide !== wide ||
		flames.tall !== tall ||
		Math.abs(time - flames.at) > RESTART_GAP_SECONDS;
	if (isNew) {
		flames = {
			wide,
			tall,
			heat: new Float32Array(wide * tall),
			at: time - WARM_UP_SECONDS,
		};
		flames.heat.fill(1, wide * (tall - 1));
	}

	const { heat } = flames;
	while (flames.at < time) {
		flames.at += FLAME_STEP;
		for (let x = 0; x < wide; x++) {
			for (let y = 1; y < tall; y++) {
				const from = y * wide + x;
				const luck = Math.random();
				const to = from - wide - Math.floor(luck * 3) + 1;
				if (to >= 0) heat[to] = Math.max(heat[from] - luck * (1.9 / tall), 0);
			}
		}
	}

	for (let y = 0; y < tall; y++) {
		for (let x = 0; x < wide; x++) {
			const warm = heat[y * wide + x];
			const flame = FLAMES.find(([least]) => warm > least);
			if (flame) shaded(x, y, 0.25 + warm * 0.75, flame[1]);
		}
	}
};
