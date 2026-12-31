import type { Sheet } from "../../sheet.ts";
import { CELL_ASPECT } from "../maths.ts";
import type { Scene } from "../scene.ts";

const COUNTDOWN_DIGITS: Record<number, string[]> = {
	3: ["#####", "    #", " ####", "    #", "#####"],
	2: ["#####", "    #", "#####", "#    ", "#####"],
	1: ["  ## ", " ### ", "  ## ", "  ## ", "#####"],
};
const COUNTDOWN_FROM = 3;
const CONTROL_ROWS = 3;
const PLAYED_PER_SECOND = 0.04;

const drawCountdown = (sheet: Sheet, time: number) => {
	const middle = { x: sheet.width / 2, y: (sheet.height - CONTROL_ROWS) / 2 };
	const hand = (time % 1) * Math.PI * 2 - Math.PI / 2;
	const radius = Math.min(middle.y - 1, 11);

	for (let y = 0; y < sheet.height - CONTROL_ROWS; y++) {
		for (let x = 0; x < sheet.width; x++) {
			const across = (x - middle.x) * CELL_ASPECT;
			const down = y - middle.y;
			const angle = Math.atan2(down, across);
			const isSwept =
				(angle - -Math.PI / 2 + Math.PI * 2) % (Math.PI * 2) <
				hand + Math.PI / 2;
			const far = Math.hypot(across, down);
			const isRing =
				Math.abs(far - radius) < 0.55 || Math.abs(far - radius * 0.78) < 0.4;

			if (isRing) sheet.write(x, y, "o", { tone: 0.9 });
			else if (isSwept) sheet.write(x, y, ":", { tone: 0.35 });
		}
	}

	const count = COUNTDOWN_FROM - (Math.floor(time) % COUNTDOWN_FROM);
	COUNTDOWN_DIGITS[count].forEach((line, row) => {
		[...line].forEach((glyph, column) => {
			const isLit = glyph === "#";
			sheet.write(middle.x - 5 + column * 2, middle.y - 2 + row, "  ", {
				isInverse: isLit,
				tone: isLit ? 1 : 0.35,
			});
		});
	});
};

export const scene = (): Scene => ({
	draw: (sheet, { time }) => {
		drawCountdown(sheet, time);

		const bottom = sheet.height - 2;
		const track = sheet.width - 16;
		const played = Math.floor(((time * PLAYED_PER_SECOND) % 1) * track);
		const clock = String(Math.floor(time) % 60).padStart(2, "0");

		sheet.write(1, bottom, ">", { isBright: true });
		sheet.write(
			4,
			bottom,
			`${"=".repeat(played)}O${"-".repeat(track - played)}`,
		);
		sheet.write(sheet.width - 9, bottom, `${clock}/1:00`, { tone: 0.7 });
	},
});
