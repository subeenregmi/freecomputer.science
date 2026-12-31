import { NARROW } from "@/demo/cells.ts";
import { statusTop, writeStatus } from "@/demo/draw.ts";
import { eased, mixedPoint, type Point } from "@/demo/maths.ts";
import type { Demo, Surface } from "@/demo/surface.ts";
import {
	type Commit,
	drawBranchName,
	drawCommit,
	drawLink,
} from "./commits.ts";

const SECONDS_PER_COMMIT = 0.7;
const HISTORY: {
	name: string;
	message: string;
	lane: 0 | 1;
	column: number;
}[] = [
	{ name: "a1f", message: "first page", lane: 0, column: 0 },
	{ name: "c07", message: "add login", lane: 0, column: 1 },
	{ name: "9be", message: "start search", lane: 1, column: 2 },
	{ name: "4d2", message: "fix typo", lane: 0, column: 2 },
	{ name: "e81", message: "rank results", lane: 1, column: 3 },
	{ name: "77a", message: "faster pages", lane: 0, column: 3 },
	{ name: "b3c", message: "test search", lane: 1, column: 4 },
];
const SEARCH_COMMITS = HISTORY.filter(({ lane }) => lane === 1);
const COPY_NAMES = ["f20", "18c", "a9d"];
const JOIN_AT = HISTORY.length + 1;
const LOOP_STEPS = JOIN_AT + 7;
const FINISHED_STEPS = JOIN_AT + 3;
const NARROW_LANES = [4, 11];
const LAST_COLUMN = 6;

const ENDINGS: Record<string, { summary: string; ready: string }> = {
	merge: {
		summary:
			"Merge: a new commit with two parents. Nothing is lost, and the line forks.",
		ready:
			"Two people worked at the same time. Now join their work with a merge.",
	},
	rebase: {
		summary:
			"Rebase: the commits are copied to the end, with new names. One straight line.",
		ready:
			"Two people worked at the same time. Now replay one line on top of the other.",
	},
	squash: {
		summary: "Squash: three commits become one. Tidy, but the steps are gone.",
		ready:
			"Two people worked at the same time. Now press one branch into a single commit.",
	},
};

type Graph = {
	at: (column: number, lane: number) => Point;
	link: (
		from: Point,
		to: Point,
		colour: "ink" | "accent",
		alpha: number,
	) => void;
	commit: (commit: Commit) => void;
};

const graphOf = (surface: Surface): Graph => {
	const { width, cell } = surface;
	const isNarrow = width < NARROW;
	const gap = width / 7.4;
	const left = gap * 0.42;
	const bottom = statusTop(surface);
	const middle = bottom * 0.66;
	const laneGap = bottom * 0.38;
	const rowsPerColumn = bottom / cell.height / (LAST_COLUMN + 0.8);

	return {
		at: (column, lane) => {
			if (!isNarrow)
				return { x: left + column * gap, y: middle - lane * laneGap };

			const row = Math.round(1 + (column + lane * 0.5) * rowsPerColumn);
			return {
				x: (NARROW_LANES[lane] + 0.5) * cell.width,
				y: row * cell.height + cell.height / 2,
			};
		},
		link: (from, to, colour, alpha) =>
			drawLink(surface, isNarrow, from, to, colour, alpha),
		commit: (commit) => drawCommit(surface, isNarrow, commit),
	};
};

const drawHistoryLinks = (
	{ at, link }: Graph,
	step: number,
	searchFade: number,
) => {
	HISTORY.forEach(({ lane, column }, index) => {
		const shown = eased(step - index);
		const parent = HISTORY.slice(0, index).findLast(
			(other) => other.lane === lane || (lane === 1 && other.column === 1),
		);
		if (!parent || shown === 0) return;

		const from = at(parent.column, parent.lane);
		link(
			from,
			mixedPoint(from, at(column, lane), shown),
			lane === 1 ? "accent" : "ink",
			(lane === 1 ? searchFade : 1) * 0.8,
		);
	});
};

const drawMerge = ({ at, link, commit }: Graph, joined: number) => {
	const spot = at(5, 0);
	const tip = at(3, 0);
	link(tip, mixedPoint(tip, spot, joined), "ink", 0.8);
	const from = at(4, 1);
	link(from, mixedPoint(from, spot, joined), "accent", 0.8);
	commit({
		spot,
		name: "d5e",
		message: "merge search",
		isNew: true,
		alpha: joined,
	});

	return spot;
};

const drawRebase = ({ at, link, commit }: Graph, joined: number) => {
	const movedAt = (index: number) => eased(joined * 2.2 - index * 0.5);

	SEARCH_COMMITS.forEach((_, index) => {
		const moved = movedAt(index);
		if (moved <= 0) return;

		const from = at(3 + index, 0);
		link(from, mixedPoint(from, at(4 + index, 0), moved), "accent", 0.8);
	});
	SEARCH_COMMITS.forEach((source, index) => {
		const moved = movedAt(index);
		const spot = mixedPoint(at(source.column, 1), at(4 + index, 0), moved);
		commit({
			spot,
			name: COPY_NAMES[index],
			message: source.message,
			isNew: true,
			alpha: moved,
		});
	});

	return at(6, 0);
};

const drawSquash = ({ at, link, commit }: Graph, joined: number) => {
	const to = at(4.4, 0);
	const tip = at(3, 0);
	link(tip, mixedPoint(tip, to, joined), "ink", 0.8);
	for (const source of SEARCH_COMMITS) {
		commit({
			spot: mixedPoint(at(source.column, 1), to, joined),
			name: source.name,
			message: "",
			isNew: true,
			alpha: 1 - joined,
		});
	}
	commit({
		spot: to,
		name: "c64",
		message: "add search",
		isNew: true,
		alpha: joined,
	});

	return to;
};

const JOINS: Record<string, (graph: Graph, joined: number) => Point> = {
	merge: drawMerge,
	rebase: drawRebase,
	squash: drawSquash,
};

const mainColumnAt = (step: number) => {
	if (step >= 7) return Math.min(Math.max(Math.floor(step) - 2, 0), 3);

	const lastMain = HISTORY.filter(
		({ lane }, index) => lane === 0 && step >= index,
	).at(-1);
	return lastMain?.column ?? 0;
};

export const demo = (): Demo => {
	let ending = "";
	let started = 0;

	return {
		secondsToFinish: () => FINISHED_STEPS * SECONDS_PER_COMMIT,
		press: (_, isStart) => {
			if (isStart) ending = "";
		},
		draw: (surface, { time, value }) => {
			const isNarrow = surface.width < NARROW;
			if (value !== ending) {
				ending = value;
				started = time;
			}
			const step = ((time - started) / SECONDS_PER_COMMIT) % LOOP_STEPS;
			const joined = eased((step - JOIN_AT) / 1.6);
			const isReplaced = value === "rebase" || value === "squash";
			const searchFade = isReplaced ? 1 - joined * 0.78 : 1;
			const graph = graphOf(surface);

			drawHistoryLinks(graph, step, searchFade);
			let mainTip = graph.at(mainColumnAt(step), 0);
			if (joined > 0) mainTip = JOINS[value]?.(graph, joined) ?? mainTip;

			HISTORY.forEach(({ name, message, lane, column }, index) => {
				const shown = eased(step - index);
				if (shown === 0) return;

				graph.commit({
					spot: graph.at(column, lane),
					name,
					message,
					isNew: Math.floor(step) === index,
					alpha: shown * (lane === 1 ? searchFade : 1),
				});
			});

			if (step > 0.5) {
				drawBranchName(surface, isNarrow, "main", mainTip, "white");
			}
			const searchTip = HISTORY.filter(
				({ lane }, index) => lane === 1 && step >= index,
			).at(-1);
			if (searchTip && searchFade > 0.5) {
				const spot = graph.at(searchTip.column, 1);
				drawBranchName(surface, isNarrow, "search", spot, "accent");
			}

			const { summary, ready } = ENDINGS[value] ?? ENDINGS.merge;
			writeStatus(surface, joined > 0 ? summary : ready);
		},
	};
};
