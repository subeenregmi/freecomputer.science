import {
	elbow,
	fillCells,
	statusTop,
	write,
	writeStatus,
} from "@/demo/draw.ts";
import { mixedPoint, type Point, seededRandom } from "@/demo/maths.ts";
import type { Demo, Surface } from "@/demo/surface.ts";
import { depthOf, emptyTree, insertKey, type Node, pathTo } from "./btree.ts";

const SECONDS_PER_STEP = 1.1;
const LOOKUPS = 6;
const HIGHEST_KEY = 98;
const KEYS_AT_START = 9;
const KEY_COLUMNS = 4;
const NODE_GAP = 2;
const MOST_LEVELS = 4;
const GLIDE_SPEED = 9;

const widthOf = (node: Node): number =>
	node.children.length === 0
		? node.keys.length * KEY_COLUMNS + 1 + NODE_GAP
		: node.children.reduce((sum, child) => sum + widthOf(child), 0);

type Tree = {
	surface: Surface;
	spots: WeakMap<Node, Point>;
	touched: Set<Node>;
	marked: (number | null)[];
	gap: number;
	glide: number;
};

const drawNode = (
	tree: Tree,
	node: Node,
	left: number,
	row: number,
	parent: Point | null,
) => {
	const { surface, spots, touched, gap } = tree;
	const { cell } = surface;
	const target = { x: left + widthOf(node) / 2, y: row };
	const from = spots.get(node) ?? parent ?? target;
	const spot = mixedPoint(from, target, tree.glide);
	spots.set(node, spot);

	const wide = node.keys.length * KEY_COLUMNS + 1;
	const first = Math.round(spot.x - wide / 2);
	const line = Math.round(spot.y);
	const isTouched = touched.has(node);
	let childLeft = left;
	node.children.forEach((child, index) => {
		drawNode(tree, child, childLeft, row + gap, spot);
		childLeft += widthOf(child);

		const end = spots.get(child) as Point;
		const isUsed = isTouched && touched.has(child);
		elbow(
			surface,
			{
				x: (first + index * KEY_COLUMNS + 0.5) * cell.width,
				y: (line + 0.5) * cell.height,
			},
			{ x: end.x * cell.width, y: (Math.round(end.y) - 0.5) * cell.height },
			isUsed ? "accent" : "ink",
			isUsed ? 1 : 0.45,
			isUsed ? 0.4 : 0.6,
		);
	});

	fillCells(
		surface,
		first,
		line,
		wide,
		isTouched ? "white" : "ink",
		isTouched ? 1 : 0.6,
	);
	node.keys.forEach((key, index) => {
		const start = first + index * KEY_COLUMNS;
		const label = ` ${String(key).padStart(2)} `;
		if (tree.marked.includes(key)) {
			fillCells(surface, start, line, label.length, "accent");
		}
		write(surface, label, start * cell.width, (line + 0.5) * cell.height, {
			colour: "deep",
		});
	});
};

export const demo = (): Demo => {
	const spots = new WeakMap<Node, Point>();
	let random = seededRandom(5);
	let root = emptyTree();
	let waiting: number[] = [];
	let stored: number[] = [];
	let touched = new Set<Node>();
	let found: number | null = null;
	let added: number | null = null;
	let message = "";
	let lookups = 0;
	let mostKeys = 0;
	let started = 0;

	const restart = () => {
		random = seededRandom(Math.floor(random() * 1e6) + 1);
		root = emptyTree();
		stored = [];
		lookups = 0;
		waiting = Array.from({ length: HIGHEST_KEY }, (_, index) => index + 1)
			.map((key) => ({ key, order: random() }))
			.sort((first, second) => first.order - second.order)
			.map(({ key }) => key);
	};

	const insert = (key: number) => {
		const grown = insertKey(root, key, mostKeys);
		root = grown.root;
		touched = grown.touched;
		stored.push(key);

		message = `Add ${key}: there is room in its node.`;
		if (grown.splits.length > 0)
			message = `Add ${key}: its node is full, so it splits and ${grown.splits[0]} moves up.`;
		if (grown.isTaller)
			message = `Add ${key}: the top node is full, so the tree grows a level.`;
	};

	const lookUp = (key: number) => {
		touched = pathTo(root, key);
		found = key;
		message = `Find ${key}: read ${touched.size} nodes, not all ${stored.length} rows.`;
	};

	const takeStep = (columns: number) => {
		found = null;
		added = null;

		const isFull =
			widthOf(root) > columns - KEY_COLUMNS * 4 || depthOf(root) > MOST_LEVELS;
		if (!isFull) {
			added = waiting.pop() as number;
			insert(added);
		} else if (lookups < LOOKUPS * 2) {
			lookups++;
			if (lookups % 2 === 1)
				lookUp(stored[Math.floor(random() * stored.length)]);
		} else {
			restart();
		}
	};

	return {
		draw: (surface, { time, elapsed, value }) => {
			const { cell, columns } = surface;
			if (mostKeys !== Number(value)) {
				mostKeys = Number(value);
				restart();
				for (let key = 0; key < KEYS_AT_START; key++) {
					insert(waiting.pop() as number);
				}
			}

			if (time - started > SECONDS_PER_STEP) {
				started = time;
				takeStep(columns);
			}

			const bottom = Math.floor(statusTop(surface) / cell.height);
			const gap = Math.min(
				Math.floor((bottom - 4) / Math.max(depthOf(root) - 1, 1)),
				8,
			);
			const glide = 1 - Math.exp(-elapsed * GLIDE_SPEED);
			drawNode(
				{ surface, spots, touched, marked: [found, added], gap, glide },
				root,
				(columns - widthOf(root)) / 2,
				1,
				null,
			);
			writeStatus(surface, message);
		},
	};
};
