import { type Program, slider } from "../program.ts";

export const program: Program = {
	ground: "#4b5404",
	ink: "#dcec86",
	name: "Inside a language model",
	summary:
		"A real one, with 25,600 numbers, running in your browser. Words go in on the left, and one new word comes out on the right. Then it does it all again.",
	legend: [
		["accent", "what it is working on"],
		["white", "the words so far"],
		["ink", "the numbers inside each word"],
	],
	control: slider("Temperature", ["careful", "wild"], [0.2, 2, 0.05], "0.7"),
};
