import type { Scene } from "../scene.ts";

const TITLE = "On Computable Numbers";
const AUTHOR = "A. M. Turing, 1936";
const LINES_READ_PER_SECOND = 3;

export const scene = (): Scene => ({
	draw: (sheet, { time }) => {
		const wide = Math.min(sheet.width - 6, 36);
		const left = Math.floor((sheet.width - wide) / 2);
		const tall = sheet.height - 2;
		const columnWide = Math.floor((wide - 7) / 2);
		const rows = tall - 11;
		const reading = Math.floor(time * LINES_READ_PER_SECOND) % (rows * 2);
		const centred = (text: string) =>
			left + Math.floor((wide - text.length) / 2);

		sheet.box(left, 1, wide, tall, { tone: 0.7 });
		sheet.write(centred(TITLE), 3, TITLE);
		sheet.write(centred(AUTHOR), 4, AUTHOR, { tone: 0.6 });
		sheet.write(left + 5, 6, "~".repeat(wide - 10), { tone: 0.5 });
		sheet.write(left + 5, 7, "~".repeat(wide - 14), { tone: 0.5 });

		for (let line = 0; line < rows * 2; line++) {
			const isSecondColumn = line >= rows;
			const isShortLine = (line * 7) % 4 === 3;
			const length = columnWide - (isShortLine ? 5 : 0);
			const isBeingRead = line === reading;

			sheet.write(
				left + 3 + (isSecondColumn ? columnWide + 1 : 0),
				9 + (line % rows),
				"-".repeat(length),
				{ isInverse: isBeingRead, tone: isBeingRead ? 1 : 0.5 },
			);
		}
	},
});
