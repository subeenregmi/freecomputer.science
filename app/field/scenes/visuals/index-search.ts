import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const KEY_COUNT = 32;
const TARGET_KEY = 21;
const MOST_LOOKS = 5;
const STEPS_PER_SECOND = 0.9;
const STEP_COUNT = 8;

export const visual: Visual = ({ wide, tall, block, say }, time) => {
	const step = Math.floor(time * STEPS_PER_SECOND) % STEP_COUNT;
	const edgeOf = (key: number) => Math.round((key / KEY_COUNT) * wide);
	const isFinished = step >= MOST_LOOKS;
	let [from, to] = [0, KEY_COUNT];

	say(0, 0, `find ${TARGET_KEY * 2}`, "string");
	for (let look = 0; look <= Math.min(step, MOST_LOOKS); look++) {
		const lookOf = (key: number): [CodeColour, number] => {
			const isIn = key >= from && key < to;
			if (!isIn) return ["comment", 0.16];

			const isFound = to - from === 1;
			if (isFound) return ["string", 1];

			return ["function", key % 2 ? 0.75 : 0.6];
		};

		for (let key = 0; key < KEY_COUNT; key++) {
			const width = edgeOf(key + 1) - edgeOf(key);
			block(edgeOf(key), 2 + look * 3, width, 2, ...lookOf(key));
		}

		const middle = (from + to) / 2;
		if (to - from > 1) {
			if (TARGET_KEY >= middle) from = middle;
			else to = middle;
		}
	}

	say(
		0,
		tall - 2,
		isFinished ? "5 looks, not 32 rows" : "half goes away each time",
		isFinished ? "function" : "comment",
	);
};
