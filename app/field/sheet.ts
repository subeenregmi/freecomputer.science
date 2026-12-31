import { CODE_COLOUR_NAMES, type CodeColour } from "@/code/highlight.ts";
import { ARM, BIG_SCALE } from "./atlas.ts";

const FIRST_PRINTABLE = 32;
const LAST_PRINTABLE = 126;
const UNKNOWN = "?".charCodeAt(0);
const HUES = Object.fromEntries(
	CODE_COLOUR_NAMES.map((name, index) => [name, index + 1]),
) as Record<CodeColour, number>;
const FLAG = { frame: 1, inverse: 2, bright: 4, big: 8, right: 16, lower: 32 };

export type Ink = {
	tone?: number;
	isInverse?: boolean;
	isBright?: boolean;
	colour?: CodeColour;
};

export type Area = { left: number; top: number; width: number; height: number };

export type Paper = {
	cells: Uint8Array<ArrayBuffer>;
	columns: number;
	rows: number;
};

export type Sheet = {
	width: number;
	height: number;
	write: (x: number, y: number, text: string, ink?: Ink) => void;
	join: (x: number, y: number, arms: number, ink?: Ink) => void;
	box: (x: number, y: number, wide: number, tall: number, ink?: Ink) => void;
	trail: (
		fromX: number,
		fromY: number,
		toX: number,
		toY: number,
		glyph: string,
		ink?: Ink,
	) => void;
	enlarged: () => Sheet;
	within: (inside: Area) => Sheet;
};

export const createSheet = (paper: Paper, area: Area, scale: number): Sheet => {
	const width = Math.floor(area.width / scale);
	const height = Math.floor(area.height / scale);

	const put = (
		x: number,
		y: number,
		glyph: number,
		isFrame: boolean,
		ink: Ink,
	) => {
		const isOnSheet = x >= 0 && y >= 0 && x < width && y < height;
		if (!isOnSheet) return;

		const { isInverse = false, isBright = false, colour } = ink;
		const { tone = isInverse || isBright ? 1 : 0.7 } = ink;
		const level = Math.min(Math.max(Math.round(tone * 255), 1), 255);
		const flags =
			(isFrame ? FLAG.frame : 0) +
			(isInverse ? FLAG.inverse : 0) +
			(isBright ? FLAG.bright : 0) +
			(scale > 1 ? FLAG.big : 0);
		const hue = colour ? HUES[colour] : 0;

		for (let down = 0; down < scale; down++) {
			for (let across = 0; across < scale; across++) {
				const column = area.left + x * scale + across;
				const row = area.top + y * scale + down;
				const isOnPaper =
					column >= 0 && row >= 0 && column < paper.columns && row < paper.rows;
				if (!isOnPaper) continue;

				const quadrant =
					(across > 0 ? FLAG.right : 0) + (down > 0 ? FLAG.lower : 0);
				const start = (row * paper.columns + column) * 4;
				const isOnBlock =
					hue > 0 && !isInverse && (paper.cells[start + 2] & FLAG.inverse) > 0;
				if (isOnBlock) {
					paper.cells[start] = glyph;
					paper.cells[start + 2] = flags + quadrant + FLAG.inverse;
					continue;
				}
				paper.cells[start] = glyph;
				paper.cells[start + 1] = level;
				paper.cells[start + 2] = flags + quadrant;
				paper.cells[start + 3] = hue;
			}
		}
	};

	const write = (x: number, y: number, text: string, ink: Ink = {}) => {
		for (let index = 0; index < text.length; index++) {
			const code = text.charCodeAt(index);
			const isPrintable = code >= FIRST_PRINTABLE && code <= LAST_PRINTABLE;

			put(
				Math.round(x) + index,
				Math.round(y),
				(isPrintable ? code : UNKNOWN) - FIRST_PRINTABLE,
				false,
				ink,
			);
		}
	};

	const join = (x: number, y: number, arms: number, ink: Ink = {}) =>
		put(Math.round(x), Math.round(y), arms, true, ink);

	const box = (
		x: number,
		y: number,
		wide: number,
		tall: number,
		ink: Ink = {},
	) => {
		const right = x + wide - 1;
		const bottom = y + tall - 1;

		for (let column = x + 1; column < right; column++) {
			join(column, y, ARM.left + ARM.right, ink);
			join(column, bottom, ARM.left + ARM.right, ink);
		}
		for (let row = y + 1; row < bottom; row++) {
			join(x, row, ARM.up + ARM.down, ink);
			join(right, row, ARM.up + ARM.down, ink);
		}
		join(x, y, ARM.right + ARM.down, ink);
		join(right, y, ARM.left + ARM.down, ink);
		join(x, bottom, ARM.right + ARM.up, ink);
		join(right, bottom, ARM.left + ARM.up, ink);
	};

	const trail = (
		fromX: number,
		fromY: number,
		toX: number,
		toY: number,
		glyph: string,
		ink: Ink = {},
	) => {
		const steps = Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY), 1);

		for (let step = 0; step <= steps; step++) {
			const share = step / steps;
			write(
				fromX + (toX - fromX) * share,
				fromY + (toY - fromY) * share,
				glyph,
				ink,
			);
		}
	};

	return {
		width,
		height,
		write,
		join,
		box,
		trail,
		enlarged: () => createSheet(paper, area, BIG_SCALE),
		within: ({ left, top, width: wide, height: tall }) =>
			createSheet(
				paper,
				{
					left: area.left + left,
					top: area.top + top,
					width: wide,
					height: tall,
				},
				scale,
			),
	};
};
