import { type Program, slider } from "../program.ts";

export const program: Program = {
	ground: "#1f641d",
	ink: "#a8e6a0",
	name: "Circles that can draw anything",
	summary:
		"Any closed line is a sum of spinning circles. This is the Fourier transform, and you can give it your own line.",
	legend: [
		["accent", "what the circles draw"],
		["white", "the circles, joined end to end"],
		["ink", "the line they are copying"],
	],
	control: slider("Circles", ["1", "80"], [1, 80, 1], "9"),
};
