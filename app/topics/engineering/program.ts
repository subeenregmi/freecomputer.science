import type { Program } from "../program.ts";

export const program: Program = {
	ground: "#0c5a96",
	ink: "#a9d8ff",
	name: "Three ways to join work",
	summary:
		"Two people changed the same project at the same time. Git can put their work together in three ways.",
	legend: [
		["white", "the main line"],
		["accent", "the search feature"],
	],
	control: {
		kind: "choice",
		label: "Join with",
		initial: "merge",
		options: ["merge", "rebase", "squash"],
	},
};
