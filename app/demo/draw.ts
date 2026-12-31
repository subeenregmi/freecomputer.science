import { codePieces } from "@/code/highlight.ts";
import { ARM, BIG, NARROW } from "./cells.ts";
import type { Colour } from "./colour.ts";
import type { Point } from "./maths.ts";
import type { Surface } from "./surface.ts";

const SOLID_ALPHA = 0.85;
const TEXTURE = " .:-=+*#";
const SOLID_EVEN_SHARE = 0.3;

type TextStyle = {
	colour?: Colour;
	alpha?: number;
	align?: "left" | "center";
	isBig?: boolean;
};

export const printable = (text: string) =>
	[...text].map((letter) => (/[ -~]/.test(letter) ? letter : "?")).join("");

export const cellCentre = ({ cell }: Surface, column: number, row: number) =>
	[(column + 0.5) * cell.width, (row + 0.5) * cell.height] as const;

export const write = (
	surface: Surface,
	text: string,
	x: number,
	y: number,
	{
		colour = "white",
		alpha = 1,
		align = "left",
		isBig = false,
	}: TextStyle = {},
) => {
	surface.flush();
	const size = isBig ? BIG : 1;
	const start = x / surface.cell.width;
	let column = Math.floor(start + 0.01);
	if (align === "center") column = Math.round(start - (text.length * size) / 2);

	let row = Math.floor(y / surface.cell.height);
	if (isBig) row = Math.round(y / surface.cell.height - 1);

	[...text].forEach((letter, index) => {
		if (isBig)
			surface.putBig(column + index * size, row, letter, colour, alpha);
		else surface.put(column + index, row, letter, colour, alpha);
	});
};

export const writeCode = (
	surface: Surface,
	line: string,
	x: number,
	y: number,
) => {
	let start = x;
	for (const { text, colour } of codePieces(line)) {
		write(surface, text, start, y, { colour });
		start += text.length * surface.cell.width;
	}
};

export const fillCells = (
	surface: Surface,
	column: number,
	row: number,
	length: number,
	colour: Colour,
	alpha = 1,
) => {
	for (let step = 0; step < length; step++) {
		surface.solid(column + step, row, colour, alpha);
	}
};

export const fillBox = (
	surface: Surface,
	x: number,
	y: number,
	width: number,
	height: number,
	colour: Colour,
	alpha = 1,
) => {
	surface.flush();
	const { cell } = surface;
	const left = Math.round(x / cell.width);
	const top = Math.round(y / cell.height);
	const right = Math.max(Math.round((x + width) / cell.width), left + 1);
	const bottom = Math.max(Math.round((y + height) / cell.height), top + 1);
	const isSolid = alpha >= SOLID_ALPHA || colour === "deep";
	const density = Math.round((alpha / SOLID_ALPHA) * (TEXTURE.length - 1));
	const texture = TEXTURE[Math.max(density, 1)];

	for (let row = top; row < bottom; row++) {
		for (let column = left; column < right; column++) {
			surface.solid(column, row, colour, isSolid ? alpha : alpha * 0.22);
			if (!isSolid)
				surface.put(column, row, texture, colour, 0.3 + alpha * 0.5);
		}
	}
};

export const strokePath = (
	surface: Surface,
	points: Point[],
	colour: Colour,
	width = 1.5,
	alpha = 1,
) => {
	if (points.length < 2) return;

	const { ctx, palette } = surface;
	const across = points.map(({ x }) => x);
	const down = points.map(({ y }) => y);

	ctx.globalAlpha = alpha;
	ctx.strokeStyle = palette[colour];
	ctx.lineWidth = width;
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	ctx.beginPath();
	for (const { x, y } of points) ctx.lineTo(x, y);
	ctx.stroke();
	ctx.globalAlpha = 1;

	surface.touch(
		Math.min(...across) - width,
		Math.min(...down) - width,
		Math.max(...across) + width,
		Math.max(...down) + width,
	);
};

export const elbow = (
	surface: Surface,
	from: Point,
	to: Point,
	colour: Colour,
	alpha = 1,
	turnShare = 0.5,
) => {
	surface.flush();
	const { cell, join } = surface;
	const [startX, endX] = [from.x, to.x].map((x) => Math.floor(x / cell.width));
	const [startY, endY] = [from.y, to.y].map((y) => Math.floor(y / cell.height));
	const turn = Math.round(startY + (endY - startY) * turnShare);
	const connect = (x: number, y: number, side: number) =>
		join(x, y, side, colour, alpha);
	const dropFrom = (x: number, top: number, bottom: number) => {
		for (let row = top; row < bottom; row++) {
			connect(x, row, ARM.down);
			connect(x, row + 1, ARM.up);
		}
	};

	dropFrom(startX, startY, turn);
	for (
		let column = Math.min(startX, endX);
		column < Math.max(startX, endX);
		column++
	) {
		connect(column, turn, ARM.right);
		connect(column + 1, turn, ARM.left);
	}
	dropFrom(endX, turn, endY);
};

export const drawPicture = (
	surface: Surface,
	picture: HTMLCanvasElement,
	height: number,
) => {
	surface.ctx.drawImage(picture, 0, 0, surface.width, height);
	surface.touch(0, 0, surface.width, height);
	surface.flush(SOLID_EVEN_SHARE);
};

export const clipTo = (
	surface: Surface,
	x: number,
	y: number,
	width: number,
	height: number,
) => {
	surface.flush();
	const { cell } = surface;
	surface.clip = {
		left: Math.round(x / cell.width),
		top: Math.round(y / cell.height),
		right: Math.round((x + width) / cell.width),
		bottom: Math.round((y + height) / cell.height),
	};
};

export const unclip = (surface: Surface) => {
	surface.flush();
	surface.clip = null;
};

export const statusTop = ({ rows, cell, width }: Surface) =>
	(rows - (width < NARROW ? 3 : 2)) * cell.height;

export const writeStatus = (surface: Surface, text: string) => {
	surface.status = text;
	const { columns, rows, cell } = surface;
	let end = text.length;
	if (text.length > columns) end = Math.max(text.lastIndexOf(" ", columns), 1);
	const lines = [text.slice(0, end), text.slice(end + 1)].filter(Boolean);

	lines.forEach((line, index) => {
		const row = rows - lines.length + index;
		write(surface, line, 0, (row + 0.5) * cell.height);
	});
};
