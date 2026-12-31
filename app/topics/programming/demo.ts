import { NARROW } from "@/demo/cells.ts";
import {
	fillBox,
	statusTop,
	write,
	writeCode,
	writeStatus,
} from "@/demo/draw.ts";
import { seededRandom } from "@/demo/maths.ts";
import type { Demo, Surface } from "@/demo/surface.ts";
import { LANGUAGES, type Step, stepsFor } from "./gcd.ts";

const SECONDS_PER_STEP = 0.75;
const REST_STEPS = 5;
const SQUARE_TONES = [0.75, 0.5, 0.32, 0.62];
const MOST_CODE_LINES = 8;

type Numbers = { a: number; b: number };
type Area = { left: number; top: number; room: number; tall: number };

const drawSquares = (
	surface: Surface,
	start: Numbers,
	{ left, top, room, tall }: Area,
	rounds: number,
) => {
	const { cell } = surface;
	const scale = Math.min(room / start.a, tall / start.b);
	let [x, y, a, b] = [left, top, start.a, start.b];
	let isWide = true;

	fillBox(surface, left, top, start.a * scale, start.b * scale, "ink", 0.12);
	for (let round = 0; round < rounds && b > 0; round++) {
		const fits = Math.floor(a / b);
		const rest = a % b;

		for (let square = 0; square < fits; square++) {
			const side = b * scale;
			const isLast = rest === 0;
			const tone = isLast ? 1 : SQUARE_TONES[round % SQUARE_TONES.length];
			fillBox(surface, x, y, side, side, isLast ? "accent" : "ink", tone);
			if (side > cell.height * 2) {
				write(surface, ` ${b} `, x + side / 2, y + side / 2, {
					align: "center",
				});
			}
			if (isWide) x += side;
			else y += side;
		}
		isWide = !isWide;
		[a, b] = [b, rest];
	}
};

const drawCode = (
	surface: Surface,
	lines: string[],
	currentLine: number,
	gap: number,
	width: number,
) => {
	const { cell } = surface;

	lines.forEach((line, index) => {
		const y = (index * gap + 0.5) * cell.height;
		if (index !== currentLine) {
			writeCode(surface, line, cell.width, y);
			return;
		}

		fillBox(
			surface,
			0,
			index * gap * cell.height,
			width,
			cell.height,
			"accent",
		);
		write(surface, line, cell.width, y, { colour: "deep" });
	});
};

const drawVariables = (
	surface: Surface,
	step: Step,
	top: number,
	boxColumns: number,
) => {
	const { cell } = surface;
	const variables: [string, number | null, boolean][] = [
		["a", step.a, step.part === "first"],
		["b", step.b, step.part === "second"],
		["rest", step.rest, step.part === "rest"],
	];

	variables.forEach(([name, held, isNew], index) => {
		const x = index * (boxColumns + 3) * cell.width;
		const wide = boxColumns * cell.width;
		fillBox(
			surface,
			x,
			top,
			wide,
			cell.height * 2,
			isNew ? "accent" : "white",
			isNew ? 1 : 0.9,
		);
		if (held !== null) {
			write(surface, String(held), x + wide / 2, top + cell.height, {
				align: "center",
				isBig: true,
				colour: "deep",
			});
		}
		write(surface, name, x + wide / 2, top + cell.height * 2.5, {
			align: "center",
			alpha: 0.7,
		});
	});
};

export const demo = (): Demo => {
	const random = seededRandom(31);
	let start = { a: 48, b: 30 };
	let steps = stepsFor(start.a, start.b);
	let started: number | null = null;

	const pickNumbers = () => {
		const unit = 2 + Math.floor(random() * 7);
		const small = 3 + Math.floor(random() * 6);

		return {
			a: unit * (small + 1 + Math.floor(random() * 7)),
			b: unit * small,
		};
	};

	return {
		secondsToFinish: () => (steps.length + 0.5) * SECONDS_PER_STEP,
		press: (_, isStart) => {
			if (!isStart) return;

			start = pickNumbers();
			steps = stepsFor(start.a, start.b);
			started = null;
		},
		draw: (surface, { time, value }) => {
			const { width, cell } = surface;
			const bottom = statusTop(surface);
			const isNarrow = width < NARROW;
			started ??= time;
			const place =
				Math.floor((time - started) / SECONDS_PER_STEP) %
				(steps.length + REST_STEPS);
			const step = steps[Math.min(place, steps.length - 1)];
			const { lines, at } = LANGUAGES[value] ?? LANGUAGES.Python;

			const gap = isNarrow ? 1 : 2;
			drawCode(
				surface,
				lines,
				at[step.part],
				gap,
				isNarrow ? width : width * 0.52,
			);

			const top = (MOST_CODE_LINES * gap + 1) * cell.height;
			const boxColumns = isNarrow ? 5 : 8;
			drawVariables(surface, step, top, boxColumns);

			const rounds = steps
				.slice(0, place + 1)
				.filter(({ part }) => part === "rest").length;
			const boxesWidth = 3 * (boxColumns + 3) * cell.width;
			const beside = {
				left: boxesWidth,
				top,
				room: width - boxesWidth,
				tall: bottom - top - cell.height,
			};
			const rightHalf = {
				left: width * 0.58,
				top: 0,
				room: width * 0.42,
				tall: bottom - cell.height,
			};
			drawSquares(surface, start, isNarrow ? beside : rightHalf, rounds);

			writeStatus(
				surface,
				step.part === "answer"
					? `The largest number that divides ${start.a} and ${start.b} is ${step.a}. Click for new numbers.`
					: `Filling a ${start.a} by ${start.b} box with squares.`,
			);
		},
	};
};
