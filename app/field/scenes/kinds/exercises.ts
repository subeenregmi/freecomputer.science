import type { Sheet } from "../../sheet.ts";
import type { Scene } from "../scene.ts";

const LIFT_SPEED = 2.6;
const REPS_PER_SET = 12;
const SET_COUNT = 9;
const BOXES_SHOWN = 8;

const drawArt = (sheet: Sheet, x: number, y: number, lines: string[]) => {
	lines.forEach((line, row) => {
		[...line].forEach((glyph, column) => {
			if (glyph !== " ") sheet.write(x + column, y + row, glyph, { tone: 1 });
		});
	});
};

export const scene = (): Scene => ({
	draw: (sheet, { time }) => {
		const lift = (1 - Math.cos(time * LIFT_SPEED)) / 2;
		const reps = Math.floor((time * LIFT_SPEED) / (Math.PI * 2)) + 1;
		const middle = Math.floor(sheet.width / 2);
		const ground = sheet.height - 3;
		const head = ground - 9 + (lift < 0.25 ? 1 : 0);
		const bar = Math.round(ground - 5 - lift * 8);
		const isUp = lift > 0.55;
		const face = isUp ? " (^o^)" : " (o_o)";

		sheet.write(middle - 11, bar, "[][]===============[][]");
		drawArt(sheet, middle - 3, head, ["  ___", face, "  \\_/"]);

		for (const side of [-1, 1]) {
			const isRaised = bar < head + 3;
			const slant = side < 0 === isRaised ? "\\" : "/";

			sheet.trail(
				middle + side * 3,
				head + (isRaised ? 2 : 4),
				middle + side * 5,
				bar + (isRaised ? 1 : -1),
				slant,
			);
			sheet.write(middle + side * 2, head + 3, "_");
			sheet.trail(
				middle + side,
				head + 6,
				middle + side * 3,
				ground - 1,
				side < 0 ? "/" : "\\",
			);
		}
		sheet.write(middle - 1, head + 3, "|#|");
		sheet.write(middle - 1, head + 4, "|#|");
		sheet.write(middle - 1, head + 5, "|_|");
		sheet.write(2, ground, "-".repeat(sheet.width - 4), { tone: 0.5 });

		const set = 1 + (Math.floor(reps / REPS_PER_SET) % SET_COUNT);
		sheet.write(2, 1, `problem set ${set}`, { tone: 0.7 });

		const done = reps % REPS_PER_SET;
		const ticked = "[x]".repeat(Math.min(done, BOXES_SHOWN));
		const open = "[ ]".repeat(Math.max(BOXES_SHOWN - done, 0));
		sheet.write(2, 2, `${ticked}${open}`.slice(0, sheet.width - 4));
	},
});
