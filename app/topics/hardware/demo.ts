import { NARROW } from "@/demo/cells.ts";
import {
	clipTo,
	fillCells,
	statusTop,
	unclip,
	write,
	writeStatus,
} from "@/demo/draw.ts";
import { mixed, seededRandom } from "@/demo/maths.ts";
import type { Demo, Surface } from "@/demo/surface.ts";
import {
	createPipeline,
	cyclesPerInstruction,
	type Instruction,
	stageAt,
} from "./pipeline.ts";

const CYCLES_PER_SECOND = 2;
const STAGE_TONES: Record<string, number> = {
	F: 0.3,
	D: 0.45,
	X: 1,
	M: 0.65,
	W: 0.85,
};
const TOP_ROW = 2;
const CYCLES_AT_START = 16;
const LONGEST_FRAME = 14;
const SCROLL_SPEED = 14;
const FARTHEST_GLIDE = 4;

type Chart = {
	labelColumns: number;
	stageColumns: number;
	firstCycle: number;
	now: number;
};

const writeCycleNumbers = (
	surface: Surface,
	{ labelColumns, stageColumns, firstCycle, now }: Chart,
	cycles: number,
) => {
	const { cell } = surface;

	for (let index = 0; index < cycles; index++) {
		const at = firstCycle + index;
		const isNow = at === now;
		const left = labelColumns + index * stageColumns;
		write(
			surface,
			String(at),
			(left + stageColumns / 2 - 0.5) * cell.width,
			cell.height * 0.5,
			{
				align: "center",
				alpha: isNow ? 1 : 0.4,
				colour: isNow ? "accent" : "white",
			},
		);
	}
};

const drawInstruction = (
	surface: Surface,
	{ labelColumns, stageColumns, firstCycle, now }: Chart,
	instruction: Instruction,
	row: number,
) => {
	const { cell } = surface;
	const y = (row + 0.5) * cell.height;
	const { text, isThrownAway, isWrongGuess } = instruction;
	write(surface, text, 0, y, {
		alpha: isThrownAway ? 0.45 : 1,
		colour: isWrongGuess ? "accent" : "white",
	});

	for (let at = firstCycle; at <= now; at++) {
		const stage = stageAt(instruction, at);
		if (!stage) continue;

		const left = labelColumns + (at - firstCycle) * stageColumns;
		const isIdle = stage === "-" || stage === "x";
		const isNow = at === now;
		const isFilled = !isIdle && !isThrownAway;
		if (isFilled) {
			fillCells(
				surface,
				left,
				row,
				stageColumns - 1,
				isNow ? "accent" : "ink",
				isNow ? 1 : STAGE_TONES[stage],
			);
		}
		const isPale = isFilled && (isNow || STAGE_TONES[stage] > 0.5);
		const word = stage === "-" ? "wait".slice(0, stageColumns - 1) : stage;
		write(surface, word, (left + (stageColumns - 1) / 2) * cell.width, y, {
			align: "center",
			colour: isPale ? "deep" : "white",
			alpha: isIdle || isThrownAway ? 0.55 : 1,
		});
	}
};

export const demo = (): Demo => {
	const random = seededRandom(3);
	let pipeline = createPipeline(0, random);
	let cycle = 0;
	let wrongShare = -1;
	let scrolled = 0;

	return {
		draw: (surface, { elapsed, value }) => {
			const { width, cell, columns } = surface;
			const isNarrow = width < NARROW;
			const share = Number(value) / 100;
			if (wrongShare !== share) {
				wrongShare = share;
				pipeline = createPipeline(share, random);
				cycle = 0;
			}

			cycle +=
				cycle === 0
					? CYCLES_AT_START
					: Math.min(elapsed, LONGEST_FRAME) * CYCLES_PER_SECOND;
			const now = Math.floor(cycle);
			pipeline.fetchThrough(now + 1);

			const labelColumns = isNarrow ? 16 : 20;
			const stageColumns = isNarrow ? 3 : 5;
			const bottomRow = Math.floor(statusTop(surface) / cell.height);
			const cycles = Math.floor((columns - labelColumns) / stageColumns);
			const firstCycle = Math.max(now - cycles + 2, 0);
			const chart = { labelColumns, stageColumns, firstCycle, now };
			const active = pipeline.instructions.filter(
				({ fetched }) => fetched <= now,
			);
			const rowsShown = bottomRow - TOP_ROW;
			const target = Math.max(active.length - rowsShown, 0);
			scrolled =
				Math.abs(target - scrolled) > FARTHEST_GLIDE
					? target
					: mixed(scrolled, target, 1 - Math.exp(-elapsed * SCROLL_SPEED));
			const skipped = Math.round(scrolled);

			writeCycleNumbers(surface, chart, cycles);
			clipTo(surface, 0, TOP_ROW * cell.height, width, rowsShown * cell.height);
			active
				.slice(skipped, skipped + rowsShown)
				.forEach((instruction, line) => {
					drawInstruction(surface, chart, instruction, TOP_ROW + line);
				});
			unclip(surface);

			const each = cyclesPerInstruction(share);
			const slower = Math.round((each - 1) * 100);
			writeStatus(
				surface,
				`${each.toFixed(2)} cycles for each instruction, on average. That is ${slower}% slower than perfect.`,
			);
		},
	};
};
