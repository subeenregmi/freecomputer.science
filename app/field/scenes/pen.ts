import { type CodeColour, codePieces } from "@/code/highlight.ts";
import type { Sheet } from "../sheet.ts";
import { clamped } from "./maths.ts";
import { SHADES } from "./scene.ts";

export const BIG = 2;
export const WIDE_PER_TALL = 1.7;

const FLAT_STEEPNESS = 0.5;
const UPRIGHT_STEEPNESS = 3;
const RING_DOTS_PER_CELL = 7;
const FAINTEST_SHADE_TONE = 0.45;
const SHADE_TONE_RANGE = 0.55;

export type Visual = (pen: Pen, time: number) => void;

export type Pen = ReturnType<typeof penOn>;

const slopeGlyph = (across: number, down: number) => {
	const steepness =
		(Math.abs(down) * WIDE_PER_TALL) / Math.max(Math.abs(across), 0.01);
	if (steepness < FLAT_STEEPNESS) return "-";
	if (steepness > UPRIGHT_STEEPNESS) return "|";

	return across * down > 0 ? "\\" : "/";
};

export const penOn = (sheet: Sheet) => {
	const dot = (
		x: number,
		y: number,
		glyph: string,
		colour: CodeColour = "plain",
		tone = 1,
	) => sheet.write(x, y, glyph, { colour, tone });

	const say = (
		x: number,
		y: number,
		text: string,
		colour: CodeColour = "plain",
		tone = 1,
	) => {
		const left = Math.round(x);
		const room = {
			left,
			top: Math.round(y),
			width: Math.min(text.length * BIG, sheet.width - left),
			height: BIG,
		};

		sheet.within(room).enlarged().write(0, 0, text, { colour, tone });
	};

	return {
		wide: sheet.width,
		tall: sheet.height,
		dot,
		say,
		sayMiddle: (
			x: number,
			y: number,
			text: string,
			colour: CodeColour = "plain",
			tone = 1,
		) => say(x - text.length, y, text, colour, tone),
		code: (x: number, y: number, line: string, tone = 1) => {
			let left = x;

			for (const { text, colour } of codePieces(line)) {
				say(left, y, text, colour, tone);
				left += text.length * BIG;
			}
		},
		shaded: (x: number, y: number, light: number, colour: CodeColour) => {
			const level = clamped(light);
			const glyph = SHADES[Math.round(level * (SHADES.length - 1))];
			const tone = FAINTEST_SHADE_TONE + level * SHADE_TONE_RANGE;
			if (glyph !== " ") sheet.write(x, y, glyph, { colour, tone });
		},
		block: (
			x: number,
			y: number,
			wide: number,
			tall: number,
			colour: CodeColour,
			tone = 1,
		) => {
			const spaces = " ".repeat(Math.max(Math.round(wide), 0));
			const top = Math.round(y);

			for (let row = 0; row < Math.round(tall); row++) {
				sheet.write(x, top + row, spaces, { colour, tone, isInverse: true });
			}
		},
		frame: (
			x: number,
			y: number,
			wide: number,
			tall: number,
			colour: CodeColour = "plain",
			tone = 1,
		) =>
			sheet.box(
				Math.round(x),
				Math.round(y),
				Math.round(wide),
				Math.round(tall),
				{
					colour,
					tone,
				},
			),
		line: (
			fromX: number,
			fromY: number,
			toX: number,
			toY: number,
			colour: CodeColour = "comment",
			tone = 1,
			glyph = slopeGlyph(toX - fromX, toY - fromY),
		) => sheet.trail(fromX, fromY, toX, toY, glyph, { colour, tone }),
		ring: (
			x: number,
			y: number,
			across: number,
			down: number,
			glyph: string,
			colour: CodeColour,
			tone = 1,
		) => {
			const reach = Math.max(across, down * WIDE_PER_TALL);
			const steps = Math.ceil(reach * RING_DOTS_PER_CELL);

			for (let step = 0; step < steps; step++) {
				const angle = (step / steps) * Math.PI * 2;
				dot(
					x + Math.cos(angle) * across,
					y + Math.sin(angle) * down,
					glyph,
					colour,
					tone,
				);
			}
		},
	};
};
