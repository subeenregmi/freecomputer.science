import { statusTop, writeStatus } from "@/demo/draw.ts";
import type { Point } from "@/demo/maths.ts";
import type { Demo } from "@/demo/surface.ts";
import { type Circle, circlesOf, evenly, FULL_TURN, tipOf } from "./fourier.ts";

const SECONDS_PER_TURN = 9;
const SHORTEST_DRAWING = 12;
const TRACE_POINTS = 960;
const TAIL_SHARE = 0.94;
const TAIL_PIECES = 48;
const SMALLEST_CIRCLE = 1.5;
const PEN_RADIUS = 5;
const PI_SHAPE: [number, number][] = [
	[-1, -0.55],
	[-0.82, -0.86],
	[-0.5, -0.95],
	[1, -0.95],
	[1, -0.62],
	[0.56, -0.62],
	[0.5, 0.3],
	[0.56, 0.62],
	[0.74, 0.68],
	[0.92, 0.5],
	[1, 0.62],
	[0.8, 0.95],
	[0.5, 0.98],
	[0.24, 0.8],
	[0.18, 0.4],
	[0.24, -0.62],
	[-0.22, -0.62],
	[-0.3, 0.2],
	[-0.5, 0.95],
	[-0.86, 0.95],
	[-0.6, 0.3],
	[-0.5, -0.62],
	[-0.72, -0.58],
	[-0.88, -0.45],
	[-1, -0.55],
];

type View = { x: number; y: number; scale: number };

type Pen = { ctx: CanvasRenderingContext2D; view: View };

const placedIn = ({ x, y, scale }: View, point: Point) => ({
	x: x + point.x * scale,
	y: y + point.y * scale,
});

const stroke = (
	{ ctx, view }: Pen,
	points: Point[],
	colour: string,
	width: number,
	alpha: number,
) => {
	ctx.globalAlpha = alpha;
	ctx.strokeStyle = colour;
	ctx.lineWidth = width;
	ctx.beginPath();
	for (const point of points) {
		const { x, y } = placedIn(view, point);
		ctx.lineTo(x, y);
	}
	ctx.stroke();
};

const paintCircle = (
	{ ctx, view }: Pen,
	centre: Point,
	size: number,
	ink: string,
) => {
	const radius = size * view.scale;
	if (radius < SMALLEST_CIRCLE) return;

	const { x, y } = placedIn(view, centre);
	ctx.beginPath();
	ctx.arc(x, y, radius, 0, FULL_TURN);
	ctx.globalAlpha = 0.05;
	ctx.fillStyle = ink;
	ctx.fill();
	ctx.globalAlpha = 0.45;
	ctx.strokeStyle = ink;
	ctx.lineWidth = 1;
	ctx.stroke();
};

const paintTail = (
	pen: Pen,
	trace: Point[],
	share: number,
	tip: Point,
	colour: string,
) => {
	const reached = share * TRACE_POINTS;
	const pieceLength = (TRACE_POINTS * TAIL_SHARE) / TAIL_PIECES;

	for (let piece = 0; piece < TAIL_PIECES; piece++) {
		const isNewest = piece === 0;
		const from = Math.ceil(reached - (piece + 1) * pieceLength);
		const to = isNewest
			? Math.floor(reached)
			: Math.ceil(reached - piece * pieceLength);
		const part = Array.from(
			{ length: to - from + 1 },
			(_, index) => trace[(from + index + TRACE_POINTS) % TRACE_POINTS],
		);
		pen.ctx.lineCap = "butt";
		stroke(
			pen,
			isNewest ? [...part, tip] : part,
			colour,
			3.5,
			1 - piece / TAIL_PIECES,
		);
	}
};

const paintNib = ({ ctx, view }: Pen, tip: Point, colour: string) => {
	const { x, y } = placedIn(view, tip);
	ctx.fillStyle = colour;
	for (const [radius, alpha] of [
		[PEN_RADIUS * 2.2, 0.18],
		[PEN_RADIUS, 1],
	]) {
		ctx.globalAlpha = alpha;
		ctx.beginPath();
		ctx.arc(x, y, radius, 0, FULL_TURN);
		ctx.fill();
	}
};

export const demo = (): Demo => {
	let drawing: Point[] = [];
	let isDrawing = false;
	let shape = evenly(PI_SHAPE.map(([x, y]) => ({ x, y })));
	let circles = circlesOf(shape);
	let view: View = { x: 0, y: 0, scale: 1 };
	let trace: { circles: Circle[]; count: number; points: Point[] } | null =
		null;

	const traceOf = (count: number) => {
		if (trace?.circles === circles && trace.count === count)
			return trace.points;

		const used = circles.slice(0, count);
		const points = Array.from({ length: TRACE_POINTS }, (_, index) =>
			tipOf(used, index / TRACE_POINTS),
		);
		trace = { circles, count, points };

		return points;
	};

	return {
		press: (point, isStart) => {
			if (isStart) drawing = [];
			isDrawing = true;
			drawing.push({
				x: (point.x - view.x) / view.scale,
				y: (point.y - view.y) / view.scale,
			});
		},
		release: () => {
			isDrawing = false;
			if (drawing.length < SHORTEST_DRAWING) return;

			shape = evenly(drawing);
			circles = circlesOf(shape);
		},
		draw: (surface, { value }) => {
			const { width } = surface;
			const height = statusTop(surface);
			const count = Math.round(Number(value));
			view = {
				x: width / 2,
				y: height / 2,
				scale: Math.min(width / 2.9, height / 2.2),
			};

			const noun = count === 1 ? "circle" : "circles";
			writeStatus(
				surface,
				isDrawing
					? "Draw one line, then let go."
					: `${count} ${noun}, added together. Draw your own shape.`,
			);
		},
		paintSmooth: (ctx, { ink, white, accent }, { time, value }) => {
			const pen = { ctx, view };
			ctx.lineCap = "round";
			ctx.lineJoin = "round";

			if (isDrawing) {
				stroke(pen, drawing, accent, 4, 1);
				ctx.globalAlpha = 1;
				return;
			}

			const count = Math.round(Number(value));
			const points = traceOf(count);
			const share = (time / SECONDS_PER_TURN) % 1;

			stroke(pen, [...shape, shape[0]], ink, 1.5, 0.45);

			const arm: Point[] = [];
			const tip = tipOf(circles.slice(0, count), share, (centre, { size }) => {
				arm.push(centre);
				paintCircle(pen, centre, size, ink);
			});
			paintTail(pen, points, share, tip, accent);

			ctx.lineCap = "round";
			stroke(pen, [...arm, tip], white, 1.75, 1);
			paintNib(pen, tip, white);
			ctx.globalAlpha = 1;
		},
	};
};
