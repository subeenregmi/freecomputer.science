import {
	fillBox,
	statusTop,
	strokePath,
	write,
	writeStatus,
} from "@/demo/draw.ts";
import { mixed, mixedPoint, type Point, seededRandom } from "@/demo/maths.ts";
import type { Demo, Surface } from "@/demo/surface.ts";
import { createSender, MOST_IN_FLIGHT } from "./congestion.ts";
import { LINKS, NAMES, type Name, quickestPath } from "./routing.ts";

const SECONDS_PER_ROUND = 2.4;
const PLOT_HEIGHT = 75;
const TOUCH_RADIUS = 30;

const PLACES: Record<Name, Point> = {
	you: { x: 0, y: 0.5 },
	r1: { x: 0.2, y: 0.08 },
	r2: { x: 0.24, y: 0.82 },
	r3: { x: 0.45, y: 0.42 },
	r4: { x: 0.52, y: 0.96 },
	r5: { x: 0.68, y: 0.04 },
	r6: { x: 0.76, y: 0.68 },
	site: { x: 1, y: 0.4 },
};

type Route = ReturnType<typeof quickestPath>;
type Sender = ReturnType<typeof createSender>;
type SpotOf = (name: Name) => Point;

const isEndpoint = (name: Name) => name === "you" || name === "site";

const isWithinReach = (spot: Point, point: Point) =>
	Math.hypot(spot.x - point.x, spot.y - point.y) < TOUCH_RADIUS;

const drawLinks = (
	surface: Surface,
	spotOf: SpotOf,
	{ path }: Route,
	broken: Set<Name>,
) => {
	const links = LINKS.map(([from, to, cost]) => {
		const step = path.indexOf(from);
		return {
			start: spotOf(from),
			end: spotOf(to),
			cost,
			isBroken: broken.has(from) || broken.has(to),
			isUsed: step >= 0 && (path[step + 1] === to || path[step - 1] === to),
		};
	});

	for (const { start, end, isBroken, isUsed } of links) {
		let alpha = isUsed ? 1 : 0.45;
		if (isBroken) alpha = 0.15;
		strokePath(
			surface,
			[start, end],
			isUsed ? "white" : "ink",
			isUsed ? 4 : 2,
			alpha,
		);
	}
	for (const { start, end, cost, isBroken, isUsed } of links) {
		if (isBroken) continue;

		const middle = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
		write(surface, ` ${cost} ms `, middle.x, middle.y, {
			align: "center",
			alpha: isUsed ? 1 : 0.65,
		});
	}
};

const drawPackets = (
	surface: Surface,
	spotOf: SpotOf,
	{ path }: Route,
	{ inFlight, lost, next }: Sender,
	phase: number,
) => {
	const { cell } = surface;
	const legs = path.length - 1;
	const alongRoute = (share: number) => {
		const leg = Math.min(Math.floor(share * legs), legs - 1);
		return mixedPoint(
			spotOf(path[leg]),
			spotOf(path[leg + 1]),
			share * legs - leg,
		);
	};

	for (let index = 0; index < Math.floor(inFlight); index++) {
		const share = phase * 1.5 - (index / MOST_IN_FLIGHT) * 0.5;
		const isLost = lost.includes(index);
		const dropped = isLost ? Math.max((share - 0.5) / 0.16, 0) : 0;
		if (share < 0 || share > 1 || dropped > 1) continue;

		const spot = alongRoute(share);
		const y = spot.y + dropped * dropped * 60;
		if (dropped > 0) {
			write(surface, "xx", spot.x, y, {
				align: "center",
				colour: "accent",
				alpha: 1 - dropped * 0.6,
			});
			continue;
		}
		fillBox(
			surface,
			spot.x - cell.width,
			y - cell.height / 2,
			cell.width * 2,
			cell.height,
			"accent",
		);
		write(surface, String((next + index) % 100).padStart(2), spot.x, y, {
			align: "center",
			colour: "deep",
		});
	}
};

const drawRouters = (
	surface: Surface,
	spotOf: SpotOf,
	broken: Set<Name>,
	pointer: Point | null,
) => {
	const { cell } = surface;

	for (const name of NAMES) {
		const spot = spotOf(name);
		const isBroken = broken.has(name);
		const isNear =
			!isEndpoint(name) && pointer !== null && isWithinReach(spot, pointer);
		let wide = cell.width * (isNear ? 7 : 5);
		if (isEndpoint(name)) wide = 56;

		fillBox(
			surface,
			spot.x - wide / 2,
			spot.y - cell.height * 1.5,
			wide,
			cell.height * 3,
			isBroken ? "ink" : "white",
			isBroken ? 0.25 : 1,
		);
		write(surface, isBroken ? "off" : name, spot.x, spot.y, {
			align: "center",
			colour: isBroken ? "white" : "deep",
		});
	}
};

const drawHistory = (surface: Surface, history: number[], bottom: number) => {
	const { cell } = surface;
	const barWidth = cell.width * 2;

	write(
		surface,
		"packets sent at once, round by round",
		0,
		bottom - PLOT_HEIGHT - cell.height * 1.5,
		{ alpha: 0.6 },
	);
	history.forEach((size, index) => {
		const isLatest = index === history.length - 1;
		const rows = Math.max(
			Math.round((size / MOST_IN_FLIGHT) * (PLOT_HEIGHT / cell.height)),
			1,
		);
		fillBox(
			surface,
			index * barWidth,
			bottom - cell.height * (0.5 + rows),
			barWidth,
			cell.height * rows,
			isLatest ? "accent" : "ink",
			isLatest ? 1 : 0.7,
		);
	});
};

export const demo = (): Demo => {
	const sender = createSender(seededRandom(11));
	const broken = new Set<Name>();
	let route = quickestPath(broken);
	let started = 0;
	let lossShare = -1;
	let spotOf: SpotOf = () => ({ x: 0, y: 0 });

	return {
		press: (point, isStart) => {
			if (!isStart) return;

			const hit = NAMES.find((name) => isWithinReach(spotOf(name), point));
			if (!hit || isEndpoint(hit)) return;

			if (!broken.delete(hit)) broken.add(hit);
			route = quickestPath(broken);
		},
		draw: (surface, { time, value, pointer }) => {
			const { width, cell } = surface;
			const bottom = statusTop(surface);
			const mapHeight = bottom - PLOT_HEIGHT - cell.height * 2;
			spotOf = (name) => ({
				x: mixed(34, width - 34, PLACES[name].x),
				y: mixed(24, mapHeight - 24, PLACES[name].y),
			});
			const isConnected = route.path.length > 0;

			const loss = Number(value) / 100;
			if (loss !== lossShare) {
				lossShare = loss;
				sender.restart(loss);
				started = time;
			}
			if (time - started > SECONDS_PER_ROUND) {
				started = time;
				if (isConnected) sender.sendRound(loss);
			}

			drawLinks(surface, spotOf, route, broken);
			const phase = (time - started) / SECONDS_PER_ROUND;
			if (isConnected) drawPackets(surface, spotOf, route, sender, phase);
			drawRouters(surface, spotOf, broken, pointer);
			sender.history = sender.history.slice(
				-Math.floor(width / (cell.width * 2)),
			);
			drawHistory(surface, sender.history, bottom);

			writeStatus(
				surface,
				isConnected
					? `Through ${route.path.slice(1, -1).join(", ")} in ${route.time} ms. ${sender.resent} of ${sender.sent} packets were lost and sent again.`
					: "No route left. Click a broken router to repair it.",
			);
		},
	};
};
