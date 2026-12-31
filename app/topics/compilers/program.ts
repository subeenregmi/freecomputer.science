import type { Program } from "../program.ts";

export const program: Program = {
	ground: "#7d4a00",
	ink: "#ffd48a",
	name: "A very small compiler",
	summary:
		"Your text becomes a tree, the tree becomes instructions, and a stack runs them. Make a mistake, and it tells you where.",
	legend: [
		["accent", "running now"],
		["white", "already worked out"],
		["ink", "still to do"],
	],
	control: {
		kind: "text",
		label: "Your program",
		initial: "2 * (3 + 4) - 10 / 5",
		longest: 30,
	},
};
