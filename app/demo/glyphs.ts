const FIRST_PRINTABLE = 32;
const PRINTABLE = 95;
const SHAPES = " .,'`\"-_|/\\:=~^";
const RAMP = " .:-=+*#%@";
const LEVELS = 5;

export const ACROSS = 2;
export const DOWN = 3;
const SAMPLES = ACROSS * DOWN;

const FONT = "'Martian Mono Variable', monospace";
const GLYPH_SHARE = 0.86;

export type GlyphSheet = {
	canvas: HTMLCanvasElement;
	width: number;
	height: number;
};

export const drawnSheet = (
	width: number,
	height: number,
	colour: string,
): GlyphSheet => {
	const canvas = document.createElement("canvas");
	canvas.width = width * PRINTABLE;
	canvas.height = height;
	const ctx = canvas.getContext("2d", {
		willReadFrequently: true,
	}) as CanvasRenderingContext2D;

	ctx.fillStyle = colour;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.font = `600 condensed ${Math.round(height * 0.8)}px ${FONT}`;
	const narrowing = Math.min(
		(width * GLYPH_SHARE) / ctx.measureText("0").width,
		1,
	);

	for (let index = 0; index < PRINTABLE; index++) {
		ctx.save();
		ctx.beginPath();
		ctx.rect(index * width, 0, width, height);
		ctx.clip();
		ctx.translate((index + 0.5) * width, height * 0.54);
		ctx.scale(narrowing, 1);
		ctx.fillText(String.fromCharCode(FIRST_PRINTABLE + index), 0, 0);
		ctx.restore();
	}

	return { canvas, width, height };
};

export const glyphIndex = (letter: string) => {
	const index = letter.charCodeAt(0) - FIRST_PRINTABLE;
	return index > 0 && index < PRINTABLE ? index : 0;
};

const coverageOf = ({ canvas, width, height }: GlyphSheet, letter: string) => {
	const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
	const { data } = ctx.getImageData(
		glyphIndex(letter) * width,
		0,
		width,
		height,
	);
	const sums = new Float32Array(SAMPLES);

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const sample =
				Math.floor((y / height) * DOWN) * ACROSS +
				Math.floor((x / width) * ACROSS);
			sums[sample] += data[(y * width + x) * 4 + 3];
		}
	}

	return sums;
};

export type Matcher = (
	samples: number[],
	most: number,
	evenShare: number,
) => number;

export const createMatcher = (sheet: GlyphSheet): Matcher => {
	const shapes = [...SHAPES].map((letter) => {
		const coverage = coverageOf(sheet, letter);
		const most = Math.max(...coverage, 1);
		return {
			index: glyphIndex(letter),
			shape: coverage.map((sum) => sum / most),
		};
	});
	const ramp = [...RAMP].map(glyphIndex);
	const known = new Map<number, number>();

	const closest = (samples: number[]) => {
		let best = 0;
		let least = Infinity;
		for (const { index, shape } of shapes) {
			let far = 0;
			for (let sample = 0; sample < SAMPLES; sample++) {
				far += (shape[sample] - samples[sample]) ** 2;
			}
			if (far < least) {
				least = far;
				best = index;
			}
		}
		return best;
	};

	return (samples, most, evenShare) => {
		const least = Math.min(...samples);
		if (least / most > evenShare) {
			return ramp[
				Math.min(Math.round(most * (ramp.length - 1)), ramp.length - 1)
			];
		}

		const steps = samples.map((sample) =>
			Math.round((sample / most) * (LEVELS - 1)),
		);
		const key = steps.reduce((sum, step) => sum * LEVELS + step, 0);
		const found = known.get(key);
		if (found !== undefined) return found;

		const glyph = closest(steps.map((step) => step / (LEVELS - 1)));
		known.set(key, glyph);
		return glyph;
	};
};
