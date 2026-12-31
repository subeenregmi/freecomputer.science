import { type Program, slider } from "../program.ts";

export const program: Program = {
	ground: "#17181c",
	ink: "#d8dae2",
	name: "The busy beaver",
	summary:
		"A Turing machine with five states. It took until 2024 to prove that no machine this small runs longer and still stops.",
	legend: [
		["accent", "where the machine is"],
		["ink", "a one on the tape"],
		["faint", "a zero"],
	],
	control: slider("Steps a second", ["1", "1,000,000"], [0, 6, 0.1], "0.8"),
};
