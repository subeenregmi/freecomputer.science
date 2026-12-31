import { fillBox, strokePath, write } from "@/demo/draw.ts";
import { eased, mixed, type Point } from "@/demo/maths.ts";
import type { Surface } from "@/demo/surface.ts";

const LINK_PIECES = 16;
const NARROW_MESSAGE_COLUMN = 16;
const FAINTEST_COMMIT = 0.12;

export type Commit = {
	spot: Point;
	name: string;
	message: string;
	isNew: boolean;
	alpha: number;
};

export const drawLink = (
	surface: Surface,
	isNarrow: boolean,
	from: Point,
	to: Point,
	colour: "ink" | "accent",
	alpha: number,
) =>
	strokePath(
		surface,
		Array.from({ length: LINK_PIECES + 1 }, (_, index) => {
			const share = index / LINK_PIECES;
			return {
				x: mixed(from.x, to.x, isNarrow ? eased(share) : share),
				y: mixed(from.y, to.y, isNarrow ? share : eased(share)),
			};
		}),
		colour,
		4,
		alpha,
	);

export const drawCommit = (
	surface: Surface,
	isNarrow: boolean,
	{ spot, name, message, isNew, alpha }: Commit,
) => {
	if (alpha < FAINTEST_COMMIT) return;

	const { cell } = surface;
	const wide = cell.width * (isNarrow ? 5 : 6);
	const tall = cell.height * (isNarrow ? 1 : 3);
	const left = spot.x - wide / 2;
	const top = spot.y - tall / 2;
	fillBox(surface, left, top, wide, tall, "deep");
	fillBox(surface, left, top, wide, tall, isNew ? "accent" : "white", alpha);
	write(surface, name, spot.x, spot.y, {
		align: "center",
		colour: alpha > 0.6 ? "deep" : "white",
		alpha: Math.max(alpha, 0.4),
	});

	if (isNarrow) {
		write(surface, message, NARROW_MESSAGE_COLUMN * cell.width, spot.y, {
			alpha: alpha * 0.9,
		});
		return;
	}
	message.split(" ").forEach((word, line) => {
		write(surface, word, spot.x, spot.y + cell.height * (2.5 + line), {
			align: "center",
			alpha: alpha * 0.8,
		});
	});
};

export const drawBranchName = (
	surface: Surface,
	isNarrow: boolean,
	name: string,
	spot: Point,
	colour: "white" | "accent",
) => {
	const { cell } = surface;
	const label = ` ${name} `;
	const wide = label.length * cell.width;

	if (isNarrow) {
		const left = (surface.columns - label.length) * cell.width;
		fillBox(surface, left, spot.y - cell.height / 2, wide, cell.height, colour);
		write(surface, label, left, spot.y, { colour: "deep" });
		return;
	}
	const top = spot.y - cell.height * 4;
	fillBox(surface, spot.x - wide / 2, top, wide, cell.height, colour);
	write(surface, label, spot.x, top + cell.height / 2, {
		align: "center",
		colour: "deep",
	});
	write(surface, "|", spot.x, top + cell.height * 1.5, {
		align: "center",
		colour,
	});
};
