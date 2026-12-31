import { type Program, slider } from "../program.ts";

export const program: Program = {
	ground: "#5420a8",
	ink: "#cdb0ff",
	name: "Finding a way through",
	summary:
		"Draw walls on the grid. Then pull the slider, and let the search guess which way the goal is.",
	legend: [
		["accent", "checking now, then the path"],
		["ink", "already checked"],
		["white", "a wall"],
	],
	control: slider("Trust in the guess", ["none", "too much"], [0, 3, 0.5], "0"),
};
