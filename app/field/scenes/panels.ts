import { type CodeColour, codePieces } from "@/code/highlight.ts";
import { BIG_SCALE } from "../atlas.ts";
import type { Area, Sheet } from "../sheet.ts";
import { penOn, type Visual } from "./pen.ts";
import { clearSheet, type Scene } from "./scene.ts";

const LETTERS_PER_SECOND = 34;
const REST_SECONDS = 6;
const FADE_SECONDS = 0.6;
const WAITING_TONE = 0.3;
const VISUAL_SECONDS = 14;
const SOLVED_SHARE = 0.75;
const MARGIN = 2;
const LIGHTS: CodeColour[] = ["keyword", "string", "function"];

type Letter = { glyph: string; colour: CodeColour; x: number; y: number };

type Progress = { isDone: boolean; share: number };

const lettersOf = (code: string): Letter[] =>
	code.split("\n").flatMap((line, y) => {
		let x = 0;

		return codePieces(line).flatMap(({ text, colour }) =>
			[...text].map((glyph) => ({ glyph, colour, x: x++, y })),
		);
	});

export const drawTypedCode = (
	sheet: Sheet,
	code: string,
	time: number,
	left: number,
	top: number,
): Progress => {
	const letters = lettersOf(code).filter(({ glyph }) => glyph !== " ");
	const loopSeconds = letters.length / LETTERS_PER_SECOND + REST_SECONDS;
	const isFirstRound = Math.floor(time / loopSeconds) === 0;
	const seconds = time % loopSeconds;
	const typed = Math.min(
		Math.floor(seconds * LETTERS_PER_SECOND),
		letters.length,
	);
	const fadedTone = Math.max(
		1 - (seconds / FADE_SECONDS) * (1 - WAITING_TONE),
		WAITING_TONE,
	);

	letters.forEach(({ glyph, colour, x, y }, index) => {
		const isTyped = index < typed;
		const isHidden = !isTyped && isFirstRound;
		if (isHidden) return;

		sheet.write(left + x, top + y, glyph, {
			colour,
			tone: isTyped ? 1 : fadedTone,
		});
	});

	const last = letters[Math.max(typed - 1, 0)];
	const isCursorLit = last && time % 1 < 0.6;
	if (isCursorLit) {
		sheet.write(left + last.x + 1, top + last.y, " ", {
			colour: "plain",
			isInverse: true,
		});
	}

	return {
		isDone: typed === letters.length,
		share: typed / Math.max(letters.length, 1),
	};
};

type Panel = {
	hasLights: boolean;
	bottomRows: number;
	drawFooter?: (sheet: Sheet, progress: Progress) => void;
};

const PANELS: Record<string, Panel> = {
	book: { hasLights: false, bottomRows: 0 },
	tool: { hasLights: true, bottomRows: 0 },
	reference: { hasLights: true, bottomRows: 0 },
	exercises: {
		hasLights: true,
		bottomRows: 0,
		drawFooter: (sheet, { isDone }) => {
			const text = isDone ? "[x] solved" : "[ ] your turn";
			sheet.write(sheet.width - text.length - 1, 0, text, {
				colour: isDone ? "function" : "comment",
			});
		},
	},
	video: {
		hasLights: true,
		bottomRows: 2,
		drawFooter: (sheet, { share }) => {
			const bottom = sheet.height - 1;
			const track = sheet.width - 4;
			const played = Math.round(track * share);

			sheet.write(1, bottom, ">", { colour: "keyword" });
			sheet.write(3, bottom, "=".repeat(played), { colour: "keyword" });
			sheet.write(3 + played, bottom, "-".repeat(track - played), {
				colour: "comment",
			});
		},
	},
};

export const drawVisual = (
	sheet: Sheet,
	visual: Visual,
	time: number,
	room: Area,
): Progress => {
	visual(penOn(sheet.within(room)), time);

	const seconds = time % VISUAL_SECONDS;
	return {
		isDone: seconds > VISUAL_SECONDS * SOLVED_SHARE,
		share: seconds / VISUAL_SECONDS,
	};
};

export const panelScene = (kind: string, visual?: Visual) => (): Scene => {
	const { hasLights, bottomRows, drawFooter } = PANELS[kind] ?? PANELS.tool;
	const topRows = hasLights ? 2 : 1;

	return {
		draw: (sheet, { time, value }) => {
			clearSheet(sheet);
			const chrome = visual ? sheet.enlarged() : sheet;
			const progress = visual
				? drawVisual(sheet, visual, time, {
						left: MARGIN,
						top: topRows * BIG_SCALE,
						width: sheet.width - MARGIN * 2,
						height: sheet.height - (topRows + bottomRows) * BIG_SCALE - 1,
					})
				: drawTypedCode(sheet, value, time, 1, topRows);

			if (hasLights) {
				LIGHTS.forEach((colour, index) => {
					chrome.write(1 + index * 2, 0, "o", { colour });
				});
			}
			drawFooter?.(chrome, progress);
		},
	};
};
