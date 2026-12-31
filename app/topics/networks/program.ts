import { type Program, slider } from "../program.ts";

export const program: Program = {
	ground: "#a33404",
	ink: "#ffc79a",
	name: "Packets finding a way",
	summary:
		"Click a router to break it, and the packets take the next best route. Lose too many, and TCP slows down by itself.",
	legend: [
		["accent", "a packet"],
		["white", "the fastest route"],
		["ink", "the other links"],
	],
	control: slider("Packets lost", ["none", "40%"], [0, 40, 1], "4"),
};
