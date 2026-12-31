import type { Sheet } from "../sheet.ts";
import { drawTypedCode, drawVisual } from "./panels.ts";
import type { Visual } from "./pen.ts";
import { type Scene, typed } from "./scene.ts";
import { loadTeacher, type Teacher } from "./teachers/index.ts";
import { TEACHERS } from "./teachers/names.ts";

const SECONDS_PER_TEACHER = 9;
const CHALK_LETTERS_PER_SECOND = 9;
const DONE_PAUSE_LETTERS = 50;
const BOARD = [
	"T(n) = 2T(n/2) + n",
	"     = O(n log n)",
	"",
	"P = NP ?",
	"",
	"H(x) = -sum p log p",
	"",
	"read ch. 4 by monday",
];
const BOARD_LETTER_COUNT = BOARD.join("").length;

export const course = (): Scene => {
	const teachers = new Map<number, Teacher | null>();

	const teacherAt = (place: number) => {
		const known = teachers.get(place);
		if (known !== undefined) return known;

		teachers.set(place, null);
		loadTeacher(TEACHERS[place]).then((teacher) =>
			teachers.set(place, teacher),
		);
		return null;
	};

	return {
		draw: (sheet, { time }) => {
			const turn = Math.floor(time / SECONDS_PER_TEACHER);
			const place = turn % TEACHERS.length;
			const isHalfOver = time % SECONDS_PER_TEACHER > SECONDS_PER_TEACHER / 2;

			if (isHalfOver) teacherAt((place + 1) % TEACHERS.length);

			sheet.box(0, 0, sheet.width, sheet.height - 3, { tone: 0.6 });
			sheet.write(1, sheet.height - 3, "=".repeat(sheet.width - 2), {
				tone: 0.4,
			});
			teacherAt(place)?.draw(sheet, time);

			const letters = Math.floor(
				(time * CHALK_LETTERS_PER_SECOND) %
					(BOARD_LETTER_COUNT + DONE_PAUSE_LETTERS),
			);
			typed(BOARD, letters).forEach((line, row) => {
				sheet.write(3, 2 + row * 2, line, { tone: 0.9 });
			});
		},
	};
};

const drawBoard = (sheet: Sheet, bottom: number) => {
	for (let row = 1; row < bottom; row++) {
		sheet.write(1, row, " ".repeat(sheet.width - 2), { colour: "plain" });
	}
	sheet.box(0, 0, sheet.width, bottom + 1, { tone: 0.7 });
};

export const lesson = (teacher: Teacher, visual?: Visual) => (): Scene => ({
	draw: (sheet, { time, value }) => {
		const bottom = sheet.height - 2;

		drawBoard(sheet, bottom);
		teacher.draw(sheet, time);
		if (visual) {
			drawVisual(sheet, visual, time, {
				left: 2,
				top: 2,
				width: sheet.width - teacher.room,
				height: bottom - 3,
			});
			return;
		}
		drawTypedCode(sheet.enlarged(), value, time, 1, 1);
	},
});
