import { type Program, slider } from "../program.ts";

export const program: Program = {
	ground: "#045c70",
	ink: "#8fe3f0",
	name: "A tree that stays shallow",
	summary:
		"A B-tree is how a database finds one row among millions. When a node is full, it splits and pushes one key up.",
	legend: [
		["accent", "the key it adds or looks for"],
		["white", "nodes that it reads"],
		["ink", "nodes that it can skip"],
	],
	control: slider("Keys per node", ["2", "6"], [2, 6, 1], "3"),
};
