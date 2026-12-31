export const NARROW = 560;
const WIDE = 1080;
const WIDEST = 1500;

const NARROW_CELL = { width: 7, height: 13 };
export const CELL = { width: 8, height: 15 };
const WIDE_CELL = { width: 10, height: 19 };
const WIDEST_CELL = { width: 13, height: 24 };

export const BIG = 2;

export const ARM = { up: 1, right: 2, down: 4, left: 8 };

export type Box = { left: number; top: number; right: number; bottom: number };

type BigLetter = {
	column: number;
	row: number;
	glyph: number;
	colour: number;
	alpha: number;
};

export type Cells = ReturnType<typeof createCells>;

export const cellSizeFor = (width: number) => {
	if (width < NARROW) return NARROW_CELL;
	if (width < WIDE) return CELL;
	if (width < WIDEST) return WIDE_CELL;

	return WIDEST_CELL;
};

export const createCells = (columns: number, rows: number) => {
	const size = columns * rows;

	return {
		columns,
		rows,
		glyphs: new Uint8Array(size),
		glyphColours: new Uint8Array(size),
		glyphAlphas: new Float32Array(size),
		solids: new Uint8Array(size),
		solidAlphas: new Float32Array(size),
		arms: new Uint8Array(size),
		armColours: new Uint8Array(size),
		armAlphas: new Float32Array(size),
		bigLetters: [] as BigLetter[],
	};
};

export const clearCells = (cells: Cells) => {
	cells.glyphs.fill(0);
	cells.solidAlphas.fill(0);
	cells.arms.fill(0);
	cells.armAlphas.fill(0);
	cells.bigLetters = [];
};
