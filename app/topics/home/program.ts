import { type Program, slider } from "../program.ts";

export const program: Program = {
	ground: "#1a2ac4",
	ink: "#a9b8ff",
	name: "A fluid you can stir",
	summary:
		"Move your pointer through it. Click a letter to break it, or hold for a bigger blast.",
	legend: [],
	control: slider("Viscosity", ["water", "honey"], [0, 1, 0.01], "0.25"),
};
