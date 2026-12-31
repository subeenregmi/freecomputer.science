import type { Sheet } from "../../sheet.ts";
import { SHADES } from "../scene.ts";
import type { TeacherName } from "./names.ts";

type Clip = { columns: number; rows: number; body: number; frames: string[] };

export type Teacher = {
	room: number;
	draw: (sheet: Sheet, time: number) => void;
};

const FRAMES_PER_SECOND = 8;
const REACH_COLUMNS = 10;
const REPEAT_DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";

const clips: Record<TeacherName, () => Promise<{ default: Clip }>> = {
	writing: () => import("./writing.json"),
	drawing: () => import("./drawing.json"),
	gesturing: () => import("./gesturing.json"),
	pointing: () => import("./pointing.json"),
	explaining: () => import("./explaining.json"),
	turning: () => import("./turning.json"),
	teaching: () => import("./teaching.json"),
};

const unpacked = (frame: string) =>
	[...frame.matchAll(/(.)(.)/g)]
		.map(([, shade, length]) =>
			SHADES[Number.parseInt(shade, 16)].repeat(REPEAT_DIGITS.indexOf(length)),
		)
		.join("");

export const loadTeacher = async (name: TeacherName): Promise<Teacher> => {
	const { columns, rows, body, frames: packed } = (await clips[name]()).default;
	const frames = packed.map(unpacked);
	const loopBeats = frames.length * 2 - 2;

	return {
		room: body + REACH_COLUMNS,
		draw: (sheet, time) => {
			const beat = Math.floor(time * FRAMES_PER_SECOND) % loopBeats;
			const frame = frames[beat < frames.length ? beat : loopBeats - beat];
			const left = sheet.width - columns;
			const top = sheet.height - rows;

			for (let row = 0; row < rows; row++) {
				const line = frame.slice(row * columns, (row + 1) * columns);
				[...line].forEach((glyph, column) => {
					if (glyph !== " ")
						sheet.write(left + column, top + row, glyph, { tone: 0.95 });
				});
			}
		},
	};
};
