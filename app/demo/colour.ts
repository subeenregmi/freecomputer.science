import { CODE_COLOURS, type CodeColour } from "@/code/highlight.ts";

type ShapeColour = "deep" | "ink" | "white" | "accent";

export type Palette = Record<ShapeColour, string>;

export type Colour = ShapeColour | CodeColour;

export const SHAPE_COLOURS: ShapeColour[] = ["deep", "ink", "white", "accent"];

export const COLOURS: Colour[] = [
	...SHAPE_COLOURS,
	...(Object.keys(CODE_COLOURS) as CodeColour[]),
];

export const channelsOf = (hex: string) =>
	[1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));

export const lightOf = (red: number, green: number, blue: number) =>
	(red * 0.3 + green * 0.59 + blue * 0.11) / 255;
