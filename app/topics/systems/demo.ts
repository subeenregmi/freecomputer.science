import { NARROW } from "@/demo/cells.ts";
import {
	clipTo,
	fillBox,
	statusTop,
	unclip,
	write,
	writeStatus,
} from "@/demo/draw.ts";
import type { Demo, Surface } from "@/demo/surface.ts";
import { createScheduler, type Task } from "./scheduler.ts";

const TICKS_PER_SECOND = 9;
const TICKS_AT_START = 90;
const LONGEST_FRAME = 14;
const TONES = [1, 0.8, 0.4, 0.6, 0.3, 0.5];
const LABEL_COLUMNS = 9;
const BAR_COLUMN = 22;
const STATUS_COLUMN = 12;

type Scheduler = ReturnType<typeof createScheduler>;
type Lane = { y: number; height: number; left: number };

const drawLane = (
	surface: Surface,
	tasks: Task[],
	lane: (Task | null)[],
	{ y, height, left }: Lane,
) => {
	const { width, cell } = surface;
	let end = lane.length;

	while (end > 0) {
		const owner = lane[end - 1];
		let begin = end - 1;
		while (begin > 0 && lane[begin - 1] === owner) begin--;

		const right = width - (lane.length - end) * cell.width;
		const wide = (end - begin) * cell.width;
		if (right < left) break;

		end = begin;
		if (!owner) continue;

		const index = tasks.indexOf(owner);
		const isPage = index === 0;
		fillBox(
			surface,
			right - wide,
			y,
			wide,
			height,
			isPage ? "accent" : "ink",
			TONES[index],
		);
		if (wide >= (owner.name.length + 1) * cell.width) {
			write(
				surface,
				owner.name,
				right - wide + cell.width * 0.5,
				y + cell.height * 0.5,
				{ colour: isPage ? "deep" : "white" },
			);
		}
	}
};

const drawQueue = (
	surface: Surface,
	{ tasks, running }: Scheduler,
	top: number,
	bottomRow: number,
) => {
	const { cell } = surface;
	const isRoomy = top / cell.height + tasks.length * 2 + 2 <= bottomRow;
	const queue = [...tasks].sort(
		(first, second) => first.fairTime - second.fairTime,
	);
	const lowest = queue[0].fairTime;

	write(
		surface,
		"waiting line: least time used goes first",
		0,
		top + cell.height * 0.5,
		{ alpha: 0.6 },
	);
	queue.forEach((waiting, index) => {
		const row = index * (isRoomy ? 2 : 1) + (isRoomy ? 2.5 : 1.5);
		const y = top + row * cell.height;
		const isRunning = running.includes(waiting);
		const isPage = waiting === tasks[0];
		let status = isRunning ? "running" : "waiting";
		if (waiting.sleeping > 0) status = "asleep";
		const ahead = Math.min(
			Math.round((waiting.fairTime - lowest) * 3) + 1,
			surface.columns - BAR_COLUMN,
		);

		write(surface, waiting.name, 0, y, {
			colour: isPage ? "accent" : "white",
		});
		write(surface, status, cell.width * STATUS_COLUMN, y, {
			alpha: isRunning ? 1 : 0.5,
		});
		write(surface, "#".repeat(ahead), cell.width * BAR_COLUMN, y, {
			colour: isPage ? "accent" : "ink",
			alpha: 0.85,
		});
	});
};

export const demo = (): Demo => {
	const scheduler = createScheduler();
	const { tasks, lanes } = scheduler;
	let owed = 0;

	return {
		draw: (surface, { elapsed, value }) => {
			const { width, cell } = surface;
			const isNarrow = width < NARROW;
			const cores = Number(value);
			if (scheduler.ticks === 0) {
				for (let early = 0; early < TICKS_AT_START; early++) {
					scheduler.tick(cores);
				}
			}
			owed += Math.min(elapsed, LONGEST_FRAME) * TICKS_PER_SECOND;
			while (owed >= 1) {
				owed--;
				scheduler.tick(cores);
			}

			const left = isNarrow ? 0 : cell.width * LABEL_COLUMNS;
			const bottomRow = Math.floor(statusTop(surface) / cell.height);
			const spareRows = bottomRow - tasks.length - 3;
			const laneRows = spareRows >= cores * 3 ? 2 : 1;
			const hasLaneGap = laneRows * cores + cores <= spareRows;
			const laneGap = (laneRows + (hasLaneGap ? 1 : 0)) * cell.height;

			clipTo(surface, left, 0, width - left, bottomRow * cell.height);
			lanes.forEach((lane, core) => {
				drawLane(surface, tasks, lane, {
					y: core * laneGap,
					height: laneRows * cell.height,
					left,
				});
			});
			unclip(surface);
			if (!isNarrow) {
				for (let core = 0; core < cores; core++) {
					const y = core * laneGap + cell.height * 0.5;
					write(surface, `core ${core + 1}`, 0, y, { alpha: 0.7 });
				}
			}

			drawQueue(surface, scheduler, cores * laneGap + cell.height, bottomRow);

			const share = Math.round(
				(tasks[0].used / Math.max(scheduler.ticks, 1)) * 100,
			);
			const noun = cores === 1 ? "core" : "cores";
			writeStatus(
				surface,
				`${tasks.length} programs on ${cores} ${noun}. This page runs ${share}% of the time.`,
			);
		},
	};
};
