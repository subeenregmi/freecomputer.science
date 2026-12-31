import { type Program, slider } from "../program.ts";

export const program: Program = {
	ground: "#0a5a3c",
	ink: "#92e6bd",
	name: "Six programs, few cores",
	summary:
		"Your computer runs more programs than it has cores. A scheduler gives the next turn to whoever has had the least time.",
	legend: [
		["accent", "this page"],
		["ink", "the other programs"],
	],
	control: slider("Cores", ["1", "6"], [1, 6, 1], "2"),
};
