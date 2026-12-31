export type Control =
	| {
			kind: "slider";
			label: string;
			low: string;
			high: string;
			min: number;
			max: number;
			step: number;
			initial: string;
	  }
	| { kind: "text"; label: string; initial: string; longest: number }
	| { kind: "choice"; label: string; initial: string; options: string[] };

export type Swatch = "accent" | "white" | "ink" | "faint";

export type Program = {
	ground: string;
	ink: string;
	name: string;
	summary: string;
	legend: [Swatch, string][];
	control: Control;
};

export const slider = (
	label: string,
	[low, high]: [string, string],
	[min, max, step]: [number, number, number],
	initial: string,
): Control => ({ kind: "slider", label, low, high, min, max, step, initial });
