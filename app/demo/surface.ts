import { CODE_COLOURS } from "@/code/highlight.ts";
import {
	BIG,
	type Box,
	CELL,
	cellSizeFor,
	clearCells,
	createCells,
} from "./cells.ts";
import {
	COLOURS,
	type Colour,
	channelsOf,
	lightOf,
	type Palette,
	SHAPE_COLOURS,
} from "./colour.ts";
import {
	ACROSS,
	createMatcher,
	DOWN,
	glyphIndex,
	type Matcher,
} from "./glyphs.ts";
import type { Point } from "./maths.ts";
import { createSheets, paintCells } from "./paint.ts";
import type { Pointer } from "./pointer.ts";
import { traceShapes } from "./trace.ts";

const LINE_EVEN_SHARE = 0.7;

export type Frame = {
	time: number;
	elapsed: number;
	value: string;
	pointer: Pointer | null;
};

export type Surface = ReturnType<typeof createSurface>;

export type Demo = {
	draw: (surface: Surface, frame: Frame) => void;
	paintSmooth?: (
		ctx: CanvasRenderingContext2D,
		palette: Palette,
		frame: Frame,
	) => void;
	secondsToFinish?: () => number;
	press?: (point: Point, isStart: boolean) => void;
	release?: () => void;
};

export const createSurface = (shapePalette: Palette) => {
	const palette = { ...shapePalette, ...CODE_COLOURS };
	const shapeCanvas = document.createElement("canvas");
	const ctx = shapeCanvas.getContext("2d", {
		willReadFrequently: true,
	}) as CanvasRenderingContext2D;
	const inks = SHAPE_COLOURS.map((name) => channelsOf(palette[name]));
	const [red, green, blue] = inks[0];
	const darkest = lightOf(red, green, blue);
	const sheets = createSheets(palette);

	let match: Matcher = () => 0;
	let cells = createCells(0, 0);
	let dirty: Box | null = null;

	const surface = {
		palette,
		width: 0,
		height: 0,
		columns: 0,
		rows: 0,
		cell: CELL,
		clip: null as Box | null,
		status: "",
	};

	const isInside = (column: number, row: number) => {
		const isOnGrid =
			column >= 0 && row >= 0 && column < surface.columns && row < surface.rows;
		const { clip } = surface;
		if (!clip) return isOnGrid;

		return (
			isOnGrid &&
			column >= clip.left &&
			column < clip.right &&
			row >= clip.top &&
			row < clip.bottom
		);
	};

	const flush = (evenShare = LINE_EVEN_SHARE) => {
		if (!dirty) return;

		const area = {
			left: Math.max(Math.floor(dirty.left), 0),
			top: Math.max(Math.floor(dirty.top), 0),
			right: Math.min(Math.ceil(dirty.right) + 1, surface.columns),
			bottom: Math.min(Math.ceil(dirty.bottom) + 1, surface.rows),
		};
		dirty = null;
		if (area.right <= area.left || area.bottom <= area.top) return;

		traceShapes(ctx, area, {
			cells,
			inks,
			darkest,
			match,
			evenShare,
			isInside,
		});
	};

	const touch = (left: number, top: number, right: number, bottom: number) => {
		const box = {
			left: left / surface.cell.width - 1,
			top: top / surface.cell.height - 1,
			right: right / surface.cell.width + 1,
			bottom: bottom / surface.cell.height + 1,
		};
		if (!dirty) {
			dirty = box;
			return;
		}

		dirty = {
			left: Math.min(dirty.left, box.left),
			top: Math.min(dirty.top, box.top),
			right: Math.max(dirty.right, box.right),
			bottom: Math.max(dirty.bottom, box.bottom),
		};
	};

	const join = (
		column: number,
		row: number,
		side: number,
		colour: Colour,
		alpha: number,
	) => {
		if (!isInside(column, row)) return;

		const spot = row * surface.columns + column;
		if (cells.armAlphas[spot] <= alpha || cells.arms[spot] === 0) {
			cells.armColours[spot] = COLOURS.indexOf(colour);
			cells.armAlphas[spot] = alpha;
		}
		cells.arms[spot] |= side;
		cells.glyphs[spot] = 0;
	};

	const put = (
		column: number,
		row: number,
		letter: string,
		colour: Colour,
		alpha: number,
	) => {
		if (!isInside(column, row)) return;

		const spot = row * surface.columns + column;
		cells.glyphs[spot] = glyphIndex(letter);
		cells.glyphColours[spot] = COLOURS.indexOf(colour);
		cells.glyphAlphas[spot] = alpha;
		cells.arms[spot] = 0;
	};

	const putBig = (
		column: number,
		row: number,
		letter: string,
		colour: Colour,
		alpha: number,
	) => {
		for (let index = 0; index < BIG * BIG; index++) {
			const x = column + (index % BIG);
			const y = row + Math.floor(index / BIG);
			if (!isInside(x, y)) continue;

			cells.glyphs[y * surface.columns + x] = 0;
			cells.arms[y * surface.columns + x] = 0;
		}
		if (!isInside(column, row)) return;

		cells.bigLetters.push({
			column,
			row,
			glyph: glyphIndex(letter),
			colour: COLOURS.indexOf(colour),
			alpha,
		});
	};

	const solid = (
		column: number,
		row: number,
		colour: Colour,
		alpha: number,
	) => {
		if (!isInside(column, row)) return;

		const spot = row * surface.columns + column;
		cells.solids[spot] = COLOURS.indexOf(colour);
		cells.solidAlphas[spot] = colour === "deep" ? 0 : alpha;
		cells.glyphs[spot] = 0;
		cells.arms[spot] = 0;
		cells.bigLetters = cells.bigLetters.filter(
			(letter) =>
				column < letter.column ||
				column >= letter.column + BIG ||
				row < letter.row ||
				row >= letter.row + BIG,
		);
	};

	const begin = (width: number, height: number, ratio: number) => {
		const cell = cellSizeFor(width);
		const columns = Math.floor(width / cell.width);
		const rows = Math.floor(height / cell.height);
		const isNewSize = columns !== surface.columns || rows !== surface.rows;
		Object.assign(surface, {
			width,
			height,
			cell,
			columns,
			rows,
			clip: null,
		});

		const wide = Math.round(cell.width * ratio);
		const tall = Math.round(cell.height * ratio);
		if (sheets.resize(ratio, wide, tall)) {
			match = createMatcher(sheets.sheetOf(COLOURS.indexOf("white"), 1));
		}

		if (isNewSize) {
			cells = createCells(columns, rows);
			shapeCanvas.width = columns * ACROSS;
			shapeCanvas.height = rows * DOWN;
		}
		clearCells(cells);
		dirty = null;
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, shapeCanvas.width, shapeCanvas.height);
		ctx.setTransform(ACROSS / cell.width, 0, 0, DOWN / cell.height, 0, 0);
	};

	const present = (target: CanvasRenderingContext2D, ratio: number) => {
		flush();
		paintCells(target, {
			cells,
			palette,
			sheets,
			wide: Math.round(surface.cell.width * ratio),
			tall: Math.round(surface.cell.height * ratio),
			thin: Math.max(1, Math.round(ratio)),
		});
	};

	return Object.assign(surface, {
		ctx,
		touch,
		flush,
		join,
		put,
		putBig,
		solid,
		begin,
		present,
	});
};
