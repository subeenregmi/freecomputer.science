import { type Program, slider } from "../program.ts";

export const program: Program = {
	ground: "#a3155f",
	ink: "#ffb0d6",
	name: "A donut and a ball",
	summary:
		"For each point, a ray flies into the scene and stops at the first thing it hits. The brighter the light there, the heavier the letter.",
	legend: [],
	control: slider("Blend", ["apart", "melted"], [0, 1, 0.01], "0.35"),
};
