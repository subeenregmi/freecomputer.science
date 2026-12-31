import type { Sheet } from "../sheet.ts";
import { CELL_ASPECT, eased, mixed } from "./maths.ts";
import type { Scene } from "./scene.ts";

const LOOP_SECONDS = 9;
const LABEL = "TOOLS";
const LABEL_GAP = 1.9;
const TOOLS = [
	{
		name: "hammer",
		art: [
			" _______ ",
			"|#######]",
			"|#######]",
			"   |=|   ",
			"   |=|   ",
			"   |=|   ",
			"   |=|   ",
			"   |_|   ",
		],
	},
	{
		name: "wrench",
		art: [
			" _     _ ",
			"/ \\___/ \\",
			"\\       /",
			" \\_   _/ ",
			"   | |   ",
			"   | |   ",
			"   | |   ",
			"   |_|   ",
		],
	},
	{
		name: "screwdriver",
		art: [
			"    |    ",
			"    |    ",
			"    |    ",
			"   _|_   ",
			"  |###|  ",
			"  |###|  ",
			"  |###|  ",
			"  |___|  ",
		],
	},
];
const TOOL_COLUMNS = 15;
const TOOL_ART_WIDE = 9;
const LID_OPEN_ANGLE = 1.95;
const GROUND_SHARE = 0.78;

type Vector = [number, number, number];
type Move = (point: Vector) => Vector;
type Solid = {
	centre: Vector;
	size: Vector;
	move?: Move;
	isOpen?: boolean;
};

const between = (from: Vector, to: Vector, share: number): Vector => [
	mixed(from[0], to[0], share),
	mixed(from[1], to[1], share),
	mixed(from[2], to[2], share),
];

const FACES = [
	[0, 1, 2, 3],
	[4, 5, 6, 7],
	[0, 1, 4, 5],
	[2, 3, 6, 7],
	[0, 2, 4, 6],
	[1, 3, 5, 7],
];
const OPEN_FACE = FACES[3];
const EDGES = [
	[0, 1],
	[2, 3],
	[4, 5],
	[6, 7],
	[0, 2],
	[1, 3],
	[4, 6],
	[5, 7],
	[0, 4],
	[1, 5],
	[2, 6],
	[3, 7],
];
const FACE_STEPS = 46;
const EDGE_BIAS = 0.26;
const CHEST: Vector = [2.5, 0.85, 1.15];

const easedBetween = (time: number, from: number, to: number) =>
	eased((time - from) / (to - from));

const edgeGlyph = (across: number, down: number) => {
	const isFlat = Math.abs(down) < Math.abs(across) * 0.3;
	if (isFlat) return "=";

	const isSteep = Math.abs(across) < Math.abs(down) * 0.3;
	if (isSteep) return "|";

	return across * down > 0 ? "\\" : "/";
};

const turnedX = ([x, y, z]: Vector, angle: number): Vector => [
	x,
	y * Math.cos(angle) - z * Math.sin(angle),
	y * Math.sin(angle) + z * Math.cos(angle),
];

const turnedY = ([x, y, z]: Vector, angle: number): Vector => [
	x * Math.cos(angle) + z * Math.sin(angle),
	y,
	-x * Math.sin(angle) + z * Math.cos(angle),
];

export const toolbox = (): Scene => {
	let depths = new Float32Array(0);

	const spotOf = (sheet: Sheet, [x, y, z]: Vector, zoom: number) => {
		const near = 1 / (1 + z * 0.13);

		return {
			column: sheet.width / 2 + (x * zoom * near) / CELL_ASPECT,
			row: sheet.height * GROUND_SHARE - y * zoom * near,
			z,
		};
	};

	const cornersOf = ({ centre, size, move }: Solid, camera: Move) =>
		Array.from({ length: 8 }, (_, index) => {
			const corner: Vector = [
				centre[0] + (index & 1 ? 0.5 : -0.5) * size[0],
				centre[1] + (index & 2 ? 0.5 : -0.5) * size[1],
				centre[2] + (index & 4 ? 0.5 : -0.5) * size[2],
			];
			return camera(move ? move(corner) : corner);
		});

	const eachSpot = (
		sheet: Sheet,
		zoom: number,
		point: Vector,
		visit: (index: number, column: number, row: number, z: number) => void,
	) => {
		const spot = spotOf(sheet, point, zoom);
		const column = Math.round(spot.column);
		const row = Math.round(spot.row);
		const isOnSheet =
			column >= 0 && row >= 0 && column < sheet.width && row < sheet.height;
		if (isOnSheet) visit(row * sheet.width + column, column, row, spot.z);
	};

	const hide = (sheet: Sheet, solid: Solid, camera: Move, zoom: number) => {
		const corners = cornersOf(solid, camera);

		for (const [a, b, c, d] of FACES) {
			const isLid = solid.isOpen && a === OPEN_FACE[0] && d === OPEN_FACE[3];
			if (isLid) continue;

			for (let u = 0; u <= FACE_STEPS; u++) {
				for (let v = 0; v <= FACE_STEPS; v++) {
					const point = between(
						between(corners[a], corners[b], u / FACE_STEPS),
						between(corners[c], corners[d], u / FACE_STEPS),
						v / FACE_STEPS,
					);
					eachSpot(sheet, zoom, point, (index, column, row, z) => {
						if (z >= depths[index]) return;
						depths[index] = z;
						sheet.write(column, row, " ");
					});
				}
			}
		}
	};

	const outline = (sheet: Sheet, solid: Solid, camera: Move, zoom: number) => {
		const corners = cornersOf(solid, camera);

		for (const [from, to] of EDGES) {
			const start = spotOf(sheet, corners[from], zoom);
			const end = spotOf(sheet, corners[to], zoom);
			const across = (end.column - start.column) * CELL_ASPECT;
			const down = end.row - start.row;
			const glyph = edgeGlyph(across, down);
			const steps = Math.ceil(
				Math.max(Math.abs(end.column - start.column), Math.abs(down)) * 1.5,
			);

			for (let step = 0; step <= steps; step++) {
				const point = between(
					corners[from],
					corners[to],
					step / Math.max(steps, 1),
				);
				eachSpot(sheet, zoom, point, (index, column, row, z) => {
					if (z < depths[index] + EDGE_BIAS)
						sheet.write(column, row, glyph, { tone: 1 });
				});
			}
		}
	};

	const nameChest = (sheet: Sheet, camera: Move, zoom: number) => {
		[...LABEL].forEach((letter, index) => {
			const x =
				((index - (LABEL.length - 1) / 2) * CELL_ASPECT * LABEL_GAP) / zoom;
			eachSpot(sheet, zoom, camera([x, 0, -CHEST[2] / 2]), (_, column, row) => {
				sheet.write(column, row, letter, { isBright: true });
			});
		});
	};

	return {
		draw: (sheet, { time }) => {
			const now = time % LOOP_SECONDS;
			const swivel = easedBetween(now, 0.7, 2.3) - easedBetween(now, 7.4, 8.8);
			const open = easedBetween(now, 1.7, 2.8) - easedBetween(now, 6.6, 7.6);
			const sway = Math.sin((now / LOOP_SECONDS) * Math.PI * 4) * 0.1 * swivel;
			const zoom = Math.min(
				sheet.height / 4.6,
				(sheet.width * CELL_ASPECT) / 3.9,
			);
			const chestTop = Math.round(sheet.height * GROUND_SHARE - zoom * 0.75);
			const camera: Move = (point) =>
				turnedX(turnedY(point, swivel * 0.72 + sway), -0.1 - swivel * 0.4);

			depths = new Float32Array(sheet.width * sheet.height).fill(Infinity);
			const hinge: Vector = [0, 0.43, 0.575];
			const lift: Move = ([x, y, z]) => {
				const swung = turnedX(
					[x - hinge[0], y - hinge[1], z - hinge[2]],
					open * LID_OPEN_ANGLE,
				);
				return [swung[0] + hinge[0], swung[1] + hinge[1], swung[2] + hinge[2]];
			};
			const solids: Solid[] = [
				{ centre: [0, 0, 0], size: CHEST, isOpen: open > 0.02 },
				{ centre: [0, 0.55, 0], size: [2.5, 0.24, 1.15], move: lift },
				{ centre: [0, 0.76, 0], size: [0.8, 0.18, 0.16], move: lift },
			];

			for (const solid of solids) hide(sheet, solid, camera, zoom);
			for (const solid of solids) outline(sheet, solid, camera, zoom);
			nameChest(sheet, camera, zoom);

			const left = Math.floor((sheet.width - TOOLS.length * TOOL_COLUMNS) / 2);
			TOOLS.forEach(({ name, art }, index) => {
				const late = index * 0.3;
				const rise =
					easedBetween(now, 2.3 + late, 3.4 + late) -
					easedBetween(now, 6 + late, 6.8 + late);
				if (rise <= 0.02) return;

				const bob = Math.sin(now * 2.2 + index * 1.9) * 0.45 * rise;
				const middle = sheet.width / 2 - 4;
				const x = Math.round(
					middle + (left + index * TOOL_COLUMNS + 3 - middle) * rise,
				);
				const top = Math.round(chestTop + 1 + (1.4 - chestTop) * rise + bob);

				art.forEach((line, row) => {
					const isInChest = top + row > chestTop + (1 - rise) * 2 + 1;
					if (isInChest) return;

					[...line].forEach((glyph, column) => {
						if (glyph !== " ")
							sheet.write(x + column, top + row, glyph, { tone: 1 });
					});
				});
				if (rise > 0.92) {
					sheet.write(
						x + Math.round((TOOL_ART_WIDE - name.length) / 2) - 1,
						top + art.length + 1,
						` ${name} `,
						{ isInverse: true },
					);
				}
			});
		},
	};
};
