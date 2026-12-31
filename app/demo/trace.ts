import type { Box, Cells } from "./cells.ts";
import { lightOf } from "./colour.ts";
import { ACROSS, DOWN, type Matcher } from "./glyphs.ts";

const FAINTEST = 0.07;
const BRIGHTEST_LIGHT = 0.92;
const FIRST_INK = 1;

type Tracing = {
	cells: Cells;
	inks: number[][];
	darkest: number;
	match: Matcher;
	evenShare: number;
	isInside: (column: number, row: number) => boolean;
};

const nearestInk = (inks: number[][], pixel: Uint8ClampedArray) => {
	const strength = Math.max(pixel[0], pixel[1], pixel[2], 1);
	let nearest = FIRST_INK;
	let least = Infinity;

	for (let index = FIRST_INK; index < inks.length; index++) {
		const peak = Math.max(...inks[index]);
		const far = inks[index].reduce(
			(sum, level, channel) =>
				sum + (level / peak - pixel[channel] / strength) ** 2,
			0,
		);
		if (far < least) {
			least = far;
			nearest = index;
		}
	}

	return nearest;
};

export const traceShapes = (
	ctx: CanvasRenderingContext2D,
	{ left, top, right, bottom }: Box,
	{ cells, inks, darkest, match, evenShare, isInside }: Tracing,
) => {
	const wide = (right - left) * ACROSS;
	const { data } = ctx.getImageData(
		left * ACROSS,
		top * DOWN,
		wide,
		(bottom - top) * DOWN,
	);
	const samples = new Array<number>(ACROSS * DOWN);

	for (let row = top; row < bottom; row++) {
		for (let column = left; column < right; column++) {
			let most = 0;
			let brightest = 0;
			for (let sample = 0; sample < samples.length; sample++) {
				const x = (column - left) * ACROSS + (sample % ACROSS);
				const y = (row - top) * DOWN + Math.floor(sample / ACROSS);
				const start = (y * wide + x) * 4;
				const light = lightOf(data[start], data[start + 1], data[start + 2]);
				const contrast = (light - darkest) / (BRIGHTEST_LIGHT - darkest);
				const seen =
					(data[start + 3] / 255) * Math.min(Math.max(contrast, 0), 1);

				samples[sample] = seen;
				if (seen > most) {
					most = seen;
					brightest = start;
				}
			}
			if (most < FAINTEST || !isInside(column, row)) continue;

			const spot = row * cells.columns + column;
			cells.glyphs[spot] = match(samples, most, evenShare);
			cells.glyphColours[spot] = nearestInk(
				inks,
				data.subarray(brightest, brightest + 3),
			);
			cells.glyphAlphas[spot] = 0.35 + most * 0.65;
			cells.solidAlphas[spot] = 0;
			cells.arms[spot] = 0;
		}
	}

	ctx.save();
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.clearRect(left * ACROSS, top * DOWN, wide, (bottom - top) * DOWN);
	ctx.restore();
};
