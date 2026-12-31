import { type Program, slider } from "../program.ts";

export const program: Program = {
	ground: "#39404b",
	ink: "#c3cede",
	name: "Five instructions at once",
	summary:
		"A processor starts the next instruction before the last one is done. F, D, X, M and W are fetch, decode, execute, memory and write.",
	legend: [
		["accent", "happening now"],
		["ink", "done"],
		["faint", "waiting, or thrown away"],
	],
	control: slider(
		"Wrong branch guesses",
		["never", "always"],
		[0, 100, 5],
		"15",
	),
};
