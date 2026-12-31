import { backdrops } from "@/topics/backdrops.ts";

export const RAMP_LENGTH = 12;
const ATLAS_COLUMNS = 95;
export const FRAME_ROW = backdrops.length;
export const CODE_ROW = backdrops.length + 1;
const ATLAS_ROWS = backdrops.length + 2;
export const BIG_SCALE = 2;

export const ARM = { up: 1, right: 2, down: 4, left: 8 };

const FIRST_PRINTABLE = 32;
const GLYPH_SHARE = 0.8;
const GLYPH_FONT = "'Martian Mono Variable', monospace";

export const loadGlyphFont = () =>
	document.fonts.load(`500 16px ${GLYPH_FONT}`, "A");

export const drawnAtlas = (width: number, height: number) => {
	const canvas = document.createElement("canvas");
	const atlas = canvas.getContext("2d") as CanvasRenderingContext2D;

	canvas.width = width * ATLAS_COLUMNS;
	canvas.height = height * ATLAS_ROWS;
	atlas.fillStyle = "#fff";
	atlas.textAlign = "center";
	atlas.textBaseline = "middle";
	atlas.font = `500 condensed ${Math.round(height * 0.84)}px ${GLYPH_FONT}`;

	const natural = atlas.measureText("0").width;
	const narrowing = Math.min((width * GLYPH_SHARE) / natural, 1);

	const drawGlyph = (glyph: string, column: number, row: number) => {
		atlas.save();
		atlas.beginPath();
		atlas.rect(column * width, row * height, width, height);
		atlas.clip();
		atlas.translate((column + 0.5) * width, (row + 0.54) * height);
		atlas.scale(narrowing, 1);
		atlas.fillText(glyph, 0, 0);
		atlas.restore();
	};

	backdrops.forEach(({ ramp }, row) => {
		[...ramp].forEach((glyph, column) => {
			drawGlyph(glyph, column, row);
		});
	});

	for (let column = 0; column < ATLAS_COLUMNS; column++) {
		drawGlyph(String.fromCharCode(FIRST_PRINTABLE + column), column, CODE_ROW);
	}

	const stroke = Math.max(1, Math.round(width / 7));
	const frameTop = FRAME_ROW * height;

	for (let arms = 1; arms < 16; arms++) {
		const left = arms * width;
		const x = left + Math.floor((width - stroke) / 2);
		const y = frameTop + Math.floor((height - stroke) / 2);
		const above = y - frameTop + stroke;
		const below = frameTop + height - y;

		if (arms & ARM.up) atlas.fillRect(x, frameTop, stroke, above);
		if (arms & ARM.down) atlas.fillRect(x, y, stroke, below);
		if (arms & ARM.left) atlas.fillRect(left, y, x - left + stroke, stroke);
		if (arms & ARM.right) atlas.fillRect(x, y, left + width - x, stroke);
	}

	return canvas;
};
