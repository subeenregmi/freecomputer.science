import { NARROW } from "@/demo/cells.ts";
import type { Colour } from "@/demo/colour.ts";
import {
	elbow,
	fillCells,
	printable,
	statusTop,
	write,
	writeStatus,
} from "@/demo/draw.ts";
import type { Demo, Surface } from "@/demo/surface.ts";
import {
	type Compiled,
	type CompileProblem,
	compiled,
	depthOf,
	instructionOf,
	type Node,
	run,
} from "./compile.ts";

const STEPS_PER_SECOND = 1.4;
const REST_STEPS = 4;
const TREE_TOP = 4;
const WIDEST_TOKEN = 64;
const STACK_COLUMN = 8;

const codeColourOf = (text: string) =>
	/^[\d.]+$/.test(text) ? "number" : "keyword";

const short = (value: number) => String(Math.round(value * 100) / 100);

const writeSource = (
	surface: Surface,
	source: string,
	from: number,
	to: number,
	colour: Colour,
) => {
	const { cell, width } = surface;
	const isBig = width >= NARROW;
	const size = isBig ? 2 : 1;

	write(
		surface,
		source.slice(from, to),
		from * size * cell.width,
		cell.height,
		{ colour, isBig },
	);
};

const markSource = (surface: Surface, from: number, length: number) => {
	const size = surface.width < NARROW ? 1 : 2;
	for (let row = 0; row < 2; row++) {
		fillCells(surface, from * size, row, length * size, "accent");
	}
};

const drawProblem = (
	surface: Surface,
	source: string,
	problem: CompileProblem | null,
) => {
	const { cell, width } = surface;
	const size = width < NARROW ? 1 : 2;
	const at = problem?.at ?? 0;
	const message = `Error: ${problem?.message}.`;

	markSource(surface, at, 1);
	writeSource(surface, source, 0, source.length, "white");
	write(surface, "^", (at + 0.25) * size * cell.width, 2.5 * cell.height, {
		colour: "accent",
	});
	write(surface, message, 0, 4.5 * cell.height);
	surface.status = message;
};

type Tree = {
	surface: Surface;
	gap: number;
	values: Map<Node, number>;
	current: Node | undefined;
	xOf: (node: Node) => number;
};

const drawTree = (tree: Tree, node: Node, depth: number) => {
	const { surface, gap, values, current, xOf } = tree;
	const { cell } = surface;
	const y = (TREE_TOP + depth * gap + 0.5) * cell.height;

	for (const child of node.children) {
		const isKnown = values.has(child);
		elbow(
			surface,
			{ x: xOf(node), y },
			{ x: xOf(child), y: y + gap * cell.height },
			isKnown ? "white" : "ink",
			isKnown ? 1 : 0.5,
			0.4,
		);
		drawTree(tree, child, depth + 1);
	}

	const value = values.get(node);
	const isPending = value === undefined;
	const label = ` ${isPending ? node.text : short(value)} `;
	const left = Math.round(xOf(node) / cell.width - label.length / 2);
	let fill: Colour = isPending ? "ink" : "white";
	if (node === current) fill = "accent";

	fillCells(
		surface,
		left,
		TREE_TOP + depth * gap,
		label.length,
		fill,
		isPending ? 0.3 : 1,
	);
	write(surface, label, left * cell.width, y, {
		colour: isPending ? codeColourOf(node.text) : "deep",
	});
};

type Listing = {
	order: Node[];
	step: number;
	values: Map<Node, number>;
	columns: number;
	room: number;
};

const drawInstructions = (
	surface: Surface,
	{ order, step, values, columns, room }: Listing,
) => {
	const { cell } = surface;
	const left = (surface.columns - columns) * cell.width;
	const skipped = Math.max(Math.min(step, order.length - 1) - room + 1, 0);

	write(surface, "instructions", left, cell.height * 0.5, { alpha: 0.6 });
	order.slice(skipped, skipped + room).forEach((node, index) => {
		const row = 2 + index;
		const isCurrent = node === order[step];
		if (isCurrent) {
			fillCells(
				surface,
				surface.columns - columns - 1,
				row,
				columns + 1,
				"accent",
			);
		}
		const [verb, operand = ""] = instructionOf(node).split(" ");
		const y = (row + 0.5) * cell.height;
		const alpha = values.has(node) ? 1 : 0.5;
		write(surface, verb, left, y, {
			alpha,
			colour: isCurrent ? "deep" : "function",
		});
		write(surface, operand, left + (verb.length + 1) * cell.width, y, {
			alpha,
			colour: isCurrent ? "deep" : "number",
		});
	});
};

const drawStack = (surface: Surface, stack: number[], row: number) => {
	const { cell } = surface;
	const y = (row - 0.5) * cell.height;
	let column = STACK_COLUMN;

	write(surface, "stack", 0, y, { alpha: 0.6 });
	stack.forEach((entry, index) => {
		const label = ` ${short(entry)} `;
		const isTop = index === stack.length - 1;
		fillCells(
			surface,
			column,
			row - 1,
			label.length,
			isTop ? "accent" : "white",
		);
		write(surface, label, column * cell.width, y, { colour: "deep" });
		column += label.length + 1;
	});
};

export const demo = (): Demo => {
	let source: string | null = null;
	let program: Compiled | null = null;
	let problem: CompileProblem | null = null;
	let started = 0;

	const compile = (text: string) => {
		source = text;
		problem = null;
		program = null;

		try {
			program = compiled(text);
		} catch (error) {
			problem = error as CompileProblem;
		}
	};

	return {
		secondsToFinish: () =>
			((program?.order.length ?? 0) + 0.5) / STEPS_PER_SECOND,
		draw: (surface, { time, value: written }) => {
			const { cell, columns, width } = surface;
			const value = printable(written);
			if (value !== source) {
				compile(value);
				started = time;
			}
			if (problem || !program) {
				drawProblem(surface, value, problem);
				return;
			}

			const { tokens, tree, order } = program;
			const listColumns = width < NARROW ? 11 : 20;
			const bottom = Math.floor(statusTop(surface) / cell.height);
			const levels = Math.max(depthOf(tree) - 1, 1);
			const gap = Math.max(
				Math.min(Math.floor((bottom - TREE_TOP - 4) / levels), 5),
				2,
			);
			const spacing = Math.min(
				((columns - listColumns - 4) * cell.width) / tokens.length,
				WIDEST_TOKEN,
			);
			const step =
				Math.floor((time - started) * STEPS_PER_SECOND) %
				(order.length + REST_STEPS);
			const { values, stack } = run(order.slice(0, step + 1));
			const current = order[step];

			for (const { text, start } of tokens) {
				writeSource(
					surface,
					value,
					start,
					start + text.length,
					codeColourOf(text),
				);
			}
			if (current) {
				const { start, text } = current.token;
				markSource(surface, start, text.length);
				writeSource(surface, value, start, start + text.length, "deep");
			}
			const xOf = (node: Node) => (tokens.indexOf(node.token) + 0.5) * spacing;
			drawTree({ surface, gap, values, current, xOf }, tree, 0);
			drawInstructions(surface, {
				order,
				step,
				values,
				columns: listColumns,
				room: bottom - 4,
			});
			drawStack(surface, stack, bottom - 1);

			writeStatus(
				surface,
				step >= order.length
					? `The answer is ${short(stack[0])}.`
					: "Operators take the top two numbers and put the result back.",
			);
		},
	};
};
