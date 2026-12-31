import type { Sheet } from "../sheet.ts";

export type Frame = {
	time: number;
	value: string;
};

export type Scene = {
	draw: (sheet: Sheet, frame: Frame) => void;
};

export const SHADES = " .:-=+*%#@";

export const typed = (lines: string[], letters: number) => {
	let left = letters;

	return lines.map((line) => {
		const shown = line.slice(0, Math.max(left, 0));
		left -= line.length;
		return shown;
	});
};

export const clearSheet = (sheet: Sheet) => {
	for (let row = 0; row < sheet.height; row++) {
		sheet.write(0, row, " ".repeat(sheet.width), { colour: "plain" });
	}
};
