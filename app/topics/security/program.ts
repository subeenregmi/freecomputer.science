import type { Program } from "../program.ts";

export const program: Program = {
	ground: "#9c1230",
	ink: "#ffabb8",
	name: "SHA-256, one bit apart",
	summary:
		"Two messages that differ by a single bit go through the real hash. Each row is one round of the hash.",
	legend: [
		["accent", "a digit that is now different"],
		["ink", "a digit that is still the same"],
	],
	control: {
		kind: "text",
		label: "Your message",
		initial: "Attack at dawn",
		longest: 40,
	},
};
