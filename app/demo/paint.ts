import { ARM, BIG, type Cells } from "./cells.ts";
import { COLOURS, type Colour } from "./colour.ts";
import { drawnSheet, type GlyphSheet } from "./glyphs.ts";

type Sheets = ReturnType<typeof createSheets>;

export const createSheets = (palette: Record<Colour, string>) => {
	const known = new Map<string, GlyphSheet>();
	let drawnAt = { ratio: 0, wide: 0, tall: 0 };

	const sheetOf = (colour: number, size: number) => {
		const key = `${colour}/${size}`;
		const found = known.get(key);
		if (found) return found;

		const sheet = drawnSheet(
			drawnAt.wide * size,
			drawnAt.tall * size,
			palette[COLOURS[colour]],
		);
		known.set(key, sheet);

		return sheet;
	};

	return {
		sheetOf,
		resize: (ratio: number, wide: number, tall: number) => {
			const isSame = drawnAt.ratio === ratio && drawnAt.wide === wide;
			if (isSame) return false;

			drawnAt = { ratio, wide, tall };
			known.clear();

			return true;
		},
	};
};

type Painting = {
	cells: Cells;
	palette: Record<Colour, string>;
	sheets: Sheets;
	wide: number;
	tall: number;
	thin: number;
};

export const paintCells = (
	target: CanvasRenderingContext2D,
	{ cells, palette, sheets, wide, tall, thin }: Painting,
) => {
	const paintArms = (spot: number, x: number, y: number) => {
		const arms = cells.arms[spot];
		const middleX = x + Math.floor((wide - thin) / 2);
		const middleY = y + Math.floor((tall - thin) / 2);

		target.globalAlpha = cells.armAlphas[spot];
		target.fillStyle = palette[COLOURS[cells.armColours[spot]]];
		if (arms & ARM.up) target.fillRect(middleX, y, thin, middleY - y + thin);
		if (arms & ARM.down)
			target.fillRect(middleX, middleY, thin, y + tall - middleY);
		if (arms & ARM.left) target.fillRect(x, middleY, middleX - x + thin, thin);
		if (arms & ARM.right)
			target.fillRect(middleX, middleY, x + wide - middleX, thin);
	};

	const paintGlyph = (
		glyph: number,
		colour: number,
		size: number,
		x: number,
		y: number,
	) => {
		const width = wide * size;
		const height = tall * size;
		const { canvas } = sheets.sheetOf(colour, size);

		target.drawImage(
			canvas,
			glyph * width,
			0,
			width,
			height,
			x,
			y,
			width,
			height,
		);
	};

	target.setTransform(1, 0, 0, 1, 0, 0);
	for (let row = 0; row < cells.rows; row++) {
		for (let column = 0; column < cells.columns; column++) {
			const spot = row * cells.columns + column;
			const x = column * wide;
			const y = row * tall;

			if (cells.solidAlphas[spot] > 0) {
				target.globalAlpha = cells.solidAlphas[spot];
				target.fillStyle = palette[COLOURS[cells.solids[spot]]];
				target.fillRect(x, y, wide, tall);
			}
			if (cells.arms[spot] > 0) paintArms(spot, x, y);
			if (cells.glyphs[spot] > 0) {
				target.globalAlpha = cells.glyphAlphas[spot];
				paintGlyph(cells.glyphs[spot], cells.glyphColours[spot], 1, x, y);
			}
		}
	}

	for (const { column, row, glyph, colour, alpha } of cells.bigLetters) {
		target.globalAlpha = alpha;
		paintGlyph(glyph, colour, BIG, column * wide, row * tall);
	}
	target.globalAlpha = 1;
};
