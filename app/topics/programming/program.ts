import type { Program } from "../program.ts";

export const program: Program = {
	ground: "#74219a",
	ink: "#e8b5ff",
	name: "One idea, six languages",
	summary:
		"The same small program, one line at a time. It finds the largest number that divides both by filling a box with squares.",
	legend: [
		["accent", "the line that runs now"],
		["ink", "squares that fit so far"],
	],
	control: {
		kind: "choice",
		label: "Language",
		initial: "Python",
		options: ["Python", "JavaScript", "C", "Go", "Rust", "Haskell"],
	},
};
