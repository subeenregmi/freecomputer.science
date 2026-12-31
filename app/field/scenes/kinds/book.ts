import { eased } from "../maths.ts";
import type { Scene } from "../scene.ts";

const SECONDS_PER_PAGE = 2.6;
const PAGE_LIFT_ROWS = 4;

export const scene = (): Scene => ({
	draw: (sheet, { time }) => {
		const tall = Math.min(sheet.height - 6, 17);
		const wide = Math.min(Math.floor(sheet.width / 2) - 3, 21);
		const top = Math.floor((sheet.height - tall) / 2) + 1;
		const spine = Math.floor(sheet.width / 2);
		const spread = Math.floor(time / SECONDS_PER_PAGE);
		const turn = eased(((time / SECONDS_PER_PAGE) % 1) * 1.5);

		const glyphOf = (page: number, row: number, column: number) => {
			const isEdge = row === 0 || row === tall - 1;
			if (isEdge) return "_";

			const isMargin = column < 2 || column > wide - 2 || row === 1;
			if (isMargin) return " ";
			if (row === tall - 2) return " ";

			const isHeading = row === 2 && page % 3 === 0;
			if (isHeading) return column < wide * 0.6 ? "#" : " ";

			const isGap = Math.sin(column * 1.7 + row * 5.1 + page * 2.3) < -0.62;
			const isLastLine = row % 6 === 2 && column > wide * 0.55;
			return isGap || isLastLine ? " " : "=";
		};

		const drawPage = (
			page: number,
			side: number,
			width: number,
			lift: number,
		) => {
			for (let step = 1; step <= width; step++) {
				const place = Math.round((step / width) * wide);
				const column = side < 0 ? wide - place : place;
				const rise = Math.round(
					lift * Math.sin((step / width) * Math.PI * 0.5),
				);
				const isOuter = step === width;

				for (let row = 0; row < tall; row++) {
					const glyph = isOuter && row > 0 ? "|" : glyphOf(page, row, column);
					sheet.write(spine + side * step, top + row - rise, glyph, {
						tone: glyph === "=" ? 0.55 : 1,
					});
				}
			}
		};

		drawPage(spread * 2, -1, wide, 0);
		drawPage(spread * 2 + 3, 1, wide, 0);

		const reach = Math.cos(turn * Math.PI) * wide;
		const width = Math.round(Math.abs(reach));
		const lift = Math.sin(turn * Math.PI) * PAGE_LIFT_ROWS;
		if (width > 0) {
			const isFront = reach > 0;
			drawPage(spread * 2 + (isFront ? 1 : 2), isFront ? 1 : -1, width, lift);
		}

		for (let row = 1; row < tall; row++) sheet.write(spine, top + row, "|");
	},
});
