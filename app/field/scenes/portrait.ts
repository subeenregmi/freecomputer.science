import type { CodeColour } from "@/code/highlight.ts";
import { penOn } from "./pen.ts";
import { clearSheet, type Scene } from "./scene.ts";

const SIZE = 9;
const HALF = Math.ceil(SIZE / 2);
const COLOURS: CodeColour[] = [
	"string",
	"keyword",
	"function",
	"type",
	"number",
	"parameter",
];
const EYE = { row: 3, column: 2 };
const SECONDS_PER_BLINK = 4.2;
const BLINK_SECONDS = 0.16;
const HASH_RANGE = 4294967296;

const seedOf = (name: string) =>
	[...name].reduce(
		(sum, letter) => (sum * 31 + letter.charCodeAt(0)) % HASH_RANGE,
		7,
	);

const seededRandom = (seed: number) => {
	let state = seed;

	return () => {
		state = (state * 1664525 + 1013904223) % HASH_RANGE;
		return state / HASH_RANGE;
	};
};

const creatureOf = (name: string) => {
	const random = seededRandom(seedOf(name));
	const randomColour = () => COLOURS[Math.floor(random() * COLOURS.length)];
	const body = randomColour();
	const trim = randomColour();
	const cells = Array.from({ length: SIZE }, (_, row) =>
		Array.from({ length: HALF }, (_, column) => {
			const isHead = row > 0 && row < SIZE - 2 && column > 0;
			const isFilled = random() < (isHead ? 0.86 : 0.45);
			if (!isFilled) return null;

			return random() < 0.24 ? trim : body;
		}),
	);

	return { cells, bounce: 1.4 + random() * 1.4 };
};

export const portrait = (): Scene => {
	let creature = creatureOf("");
	let shown = "";

	return {
		draw: (sheet, { time, value }) => {
			if (value !== shown) {
				shown = value;
				creature = creatureOf(value);
			}
			const pen = penOn(sheet);
			const high = Math.floor((sheet.height - 4) / SIZE);
			const each = Math.floor((sheet.width - 4) / SIZE);
			const left = Math.floor((sheet.width - each * SIZE) / 2);
			const lift = Math.round((Math.sin(time * creature.bounce) + 1) * 0.9);
			const top = Math.floor((sheet.height - high * SIZE) / 2) + 1 - lift;
			const isBlinking = time % SECONDS_PER_BLINK < BLINK_SECONDS;
			const look = Math.round(Math.sin(time * 0.7) * 1.2);

			clearSheet(sheet);
			for (let row = 0; row < SIZE; row++) {
				for (let column = 0; column < SIZE; column++) {
					const mirrored = Math.min(column, SIZE - 1 - column);
					const isEye = row === EYE.row && mirrored === EYE.column;
					const colour = isEye ? "plain" : creature.cells[row][mirrored];
					if (!colour) continue;

					const x = left + column * each;
					const y = top + row * high;
					const isShut = isEye && isBlinking;
					const bodyTone = column > SIZE / 2 ? 0.72 : 0.92;
					pen.block(
						x,
						y,
						each,
						isShut ? 1 : high,
						colour,
						isEye ? 1 : bodyTone,
					);

					const isStaring = isEye && !isShut;
					if (isStaring) {
						const pupilX = x + Math.floor(each / 2) - 1 + look;
						pen.block(pupilX, y + 1, 2, high - 1, "comment", 0.05);
					}
				}
			}
		},
	};
};
