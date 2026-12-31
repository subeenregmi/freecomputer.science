import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const NODE_COUNT = 15;
const NODES = Array.from({ length: NODE_COUNT }, (_, node) => node);
const NODES_PER_SECOND = 2.2;
const DONE_PAUSE_STEPS = 5;

export const visual: Visual = (
	{ wide, tall, line, block, say, sayMiddle },
	time,
) => {
	const step =
		Math.floor(time * NODES_PER_SECOND) % (NODE_COUNT + DONE_PAUSE_STEPS);
	const spotOf = (node: number) => {
		const level = Math.floor(Math.log2(node + 1));
		const place = node + 1 - 2 ** level;

		return {
			x: ((place + 0.5) / 2 ** level) * wide,
			y: 1 + level * Math.floor((tall - 5) / 3),
		};
	};
	const colourOf = (node: number): CodeColour => {
		if (node === step) return "string";
		return node < step ? "function" : "comment";
	};

	for (const node of NODES.slice(1)) {
		const from = spotOf(Math.floor((node - 1) / 2));
		const to = spotOf(node);
		line(
			from.x,
			from.y + 2,
			to.x,
			to.y - 1,
			step >= node ? "function" : "comment",
			0.8,
		);
	}
	for (const node of NODES) {
		const { x, y } = spotOf(node);
		block(x - 3, y, 6, 2, colourOf(node), node <= step ? 1 : 0.4);
	}

	say(0, tall - 2, "level by level", "comment");
	sayMiddle(
		wide - 8,
		tall - 2,
		`${Math.min(step + 1, NODE_COUNT)} of ${NODE_COUNT}`,
		"string",
	);
};
