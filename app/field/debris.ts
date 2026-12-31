import { CODE_ROW } from "./atlas.ts";
import { NUMBERS_PER_PIECE } from "./painter.ts";
import type { Grid } from "./strip.ts";

const CLICK_REACH = 165;
const FIRST_PULL_REACH = 45;
const FULL_PULL_REACH = 1250;
const PULLS_PER_SECOND = 9;
const EDGE_PULLS_PER_SECOND = 0.35;
const SWARM = { smallest: 26, widest: 150, clenched: 11 };
const CLENCH_FROM = 0.45;
const TREMBLE = { size: 0.16, speed: 47 };
const ORBIT = { slowest: 4, fastest: 10, clenched: 14, mostSpeed: 560 };
const INWARD = { perPixel: 9, most: 1250, outMost: 180 };
const GRIP = { seconds: 0.3, first: 3, full: 17 };
const PIECE_SCALE = { free: 1, clenched: 0.7, settlesPerSecond: 7 };
const SPIN = { most: 8, held: 0.3, calmsPerSecond: 5 };
const BLAST = {
	reach: 480,
	seconds: 0.16,
	frontSpeed: 1500,
	chargedFrontSpeed: 1100,
	weakest: 260,
	strongest: 1500,
	charged: 1.6,
	core: 80,
	chargedCore: 170,
	scatter: 0.55,
	nearest: 5,
};
const AIR_DRAG = { slow: 2.4, perSpeed: 1 / 1500 };
const PULL_BACK = { soonest: 0.14, latest: 0.5, growsFor: 0.7 };
const SPRING = { softest: 5.5, stiffest: 10.5, loosest: 0.34, tightest: 0.62 };
const HOME = { near: 0.7, slow: 14, latest: 7 };
const LONGEST_STEP = 1 / 120;
const LONGEST_FRAME = 0.05;
const LETTERS = "freecomputerscience";
const FIRST_PRINTABLE = 32;
const TAKEN = 255;

type Spot = { x: number; y: number };

type Hit = {
	at: number;
	from: Spot;
	push: number;
	scatter: number;
	direction: Spot | null;
};

type Piece = {
	column: number;
	row: number;
	home: Spot;
	at: Spot;
	speed: Spot;
	glyph: number;
	spin: number;
	turned: number;
	scale: number;
	orbit: number;
	isHeld: boolean;
	heldFor: number;
	freeFor: number;
	hit: Hit | null;
	pullsAfter: number;
	stiffness: number;
	looseness: number;
};

type IsLetter = (column: number, row: number) => boolean;

const between = (low: number, high: number) =>
	low + Math.random() * (high - low);

export const createDebris = (grid: Grid) => {
	let pieces: Piece[] = [];
	let missing = new Uint8Array(0);
	let centre: Spot = { x: 0, y: 0 };
	let swarm = SWARM.smallest;
	let clench = 0;
	let movedAt = 0;

	const mark = (piece: Piece, level: number) => {
		const row = piece.row - grid.topRow;
		const isOnStrip = row >= 0 && row < grid.rows;
		if (isOnStrip) missing[row * grid.columns + piece.column] = level;
	};

	const pushSwarm = (piece: Piece, seconds: number) => {
		const { at, speed, orbit } = piece;
		const across = at.x - centre.x;
		const down = at.y - centre.y;
		const far = Math.max(Math.hypot(across, down), 0.5);
		const [outX, outY] = [across / far, down / far];

		const grip = Math.min(piece.heldFor / GRIP.seconds, 1);
		const gain = GRIP.first + (GRIP.full - GRIP.first) * grip * grip;
		const inward = Math.min(
			Math.max((far - swarm * orbit) * INWARD.perPixel, -INWARD.outMost),
			INWARD.most,
		);
		const turning =
			ORBIT.slowest +
			(ORBIT.fastest - ORBIT.slowest) * (1 - orbit) +
			ORBIT.clenched * clench;
		const around = Math.min(turning * far, ORBIT.mostSpeed);
		const inwardPull = (around * around) / Math.max(far, 6);

		const wantedX = -outX * inward - outY * around;
		const wantedY = -outY * inward + outX * around;
		speed.x += ((wantedX - speed.x) * gain - outX * inwardPull) * seconds;
		speed.y += ((wantedY - speed.y) * gain - outY * inwardPull) * seconds;
	};

	const pushBlast = (piece: Piece, hit: Hit, now: number, seconds: number) => {
		const share = (now - hit.at) / BLAST.seconds;
		if (share < 0) return;
		if (share >= 1) {
			piece.hit = null;
			return;
		}
		if (!hit.direction) {
			const across = piece.at.x - hit.from.x;
			const down = piece.at.y - hit.from.y;
			const isInside = Math.hypot(across, down) < BLAST.nearest;
			const angle = isInside
				? Math.random() * Math.PI * 2
				: Math.atan2(down, across) + hit.scatter;

			hit.direction = { x: Math.cos(angle), y: Math.sin(angle) };
			piece.freeFor = 0;
		}

		const swell = (Math.sin(share * Math.PI) * Math.PI) / 2;
		const force = (hit.push / BLAST.seconds) * swell * seconds;
		piece.speed.x += hit.direction.x * force;
		piece.speed.y += hit.direction.y * force;
	};

	const pushHome = (
		{ at, home, speed, stiffness, looseness }: Piece,
		held: number,
		seconds: number,
	) => {
		const force = stiffness * stiffness * held;
		const air =
			AIR_DRAG.slow + Math.hypot(speed.x, speed.y) * AIR_DRAG.perSpeed;
		const drag = air * (1 - held) + 2 * looseness * stiffness * held;

		speed.x += ((home.x - at.x) * force - speed.x * drag) * seconds;
		speed.y += ((home.y - at.y) * force - speed.y * drag) * seconds;
	};

	const homePull = ({ freeFor, pullsAfter }: Piece) =>
		Math.min(Math.max((freeFor - pullsAfter) / PULL_BACK.growsFor, 0), 1);

	const move = (now: number, elapsed: number) => {
		const steps = Math.max(Math.ceil(elapsed / LONGEST_STEP), 1);
		const seconds = elapsed / steps;
		const settled = 1 - Math.exp(-elapsed * PIECE_SCALE.settlesPerSecond);
		const calmed = Math.exp(-elapsed * SPIN.calmsPerSecond);

		for (const piece of pieces) {
			for (let step = 0; step < steps; step++) {
				const moment = now - elapsed + (step + 1) * seconds;
				if (piece.isHeld) {
					piece.heldFor += seconds;
					pushSwarm(piece, seconds);
				} else {
					piece.freeFor += seconds;
					if (piece.hit) pushBlast(piece, piece.hit, moment, seconds);
					pushHome(piece, homePull(piece), seconds);
				}
				piece.at.x += piece.speed.x * seconds;
				piece.at.y += piece.speed.y * seconds;
			}

			const held =
				PIECE_SCALE.free + (PIECE_SCALE.clenched - PIECE_SCALE.free) * clench;
			piece.scale += ((piece.isHeld ? held : 1) - piece.scale) * settled;
			piece.turned += piece.spin * elapsed * (piece.isHeld ? SPIN.held : 1);
			if (!piece.isHeld && homePull(piece) === 1) piece.turned *= calmed;
		}
	};

	const isHome = (piece: Piece) => {
		if (piece.isHeld || piece.hit) return false;

		const { at, home, speed, freeFor } = piece;
		const isStill = Math.hypot(speed.x, speed.y) < HOME.slow;
		const isNear = Math.hypot(at.x - home.x, at.y - home.y) < HOME.near;

		return (
			(homePull(piece) === 1 && isStill && isNear) || freeFor > HOME.latest
		);
	};

	const free = (piece: Piece, slowness: number) => {
		piece.isHeld = false;
		piece.heldFor = 0;
		piece.freeFor = 0;
		piece.pullsAfter = between(PULL_BACK.soonest, PULL_BACK.latest) * slowness;
	};

	const looseLetters = (
		reach: number,
		isLetter: IsLetter,
		chanceAt: (away: number) => number,
	) => {
		const { columns, rows, topRow, cellWidth, cellHeight } = grid;
		const { x } = centre;
		const y = centre.y - topRow * cellHeight;
		const left = Math.max(Math.floor((x - reach) / cellWidth), 0);
		const right = Math.min(Math.ceil((x + reach) / cellWidth), columns);
		const top = Math.max(Math.floor((y - reach) / cellHeight), 0);
		const bottom = Math.min(Math.ceil((y + reach) / cellHeight), rows);
		const loosened: Piece[] = [];

		for (let row = top; row < bottom; row++) {
			for (let column = left; column < right; column++) {
				if (missing[row * columns + column] || !isLetter(column, row)) continue;

				const far = Math.hypot(
					(column + 0.5) * cellWidth - x,
					(row + 0.5) * cellHeight - y,
				);
				const isTaken = far < reach && Math.random() < chanceAt(far / reach);
				if (!isTaken) continue;

				const home = {
					x: (column + 0.5) * cellWidth,
					y: (row + topRow + 0.5) * cellHeight,
				};
				const letter = LETTERS.charCodeAt(
					Math.floor(Math.random() * LETTERS.length),
				);
				const piece = {
					column,
					row: row + topRow,
					home,
					at: { ...home },
					speed: { x: 0, y: 0 },
					glyph: letter - FIRST_PRINTABLE,
					spin: between(-SPIN.most, SPIN.most),
					turned: 0,
					scale: 1,
					orbit: Math.random() ** 1.25,
					isHeld: false,
					heldFor: 0,
					freeFor: 0,
					hit: null,
					pullsAfter: 0,
					stiffness: between(SPRING.softest, SPRING.stiffest),
					looseness: between(SPRING.loosest, SPRING.tightest),
				};
				loosened.push(piece);
				mark(piece, TAKEN);
			}
		}
		pieces.push(...loosened);

		return loosened;
	};

	return {
		missing: () => missing,
		isFlying: () => pieces.length > 0,
		clear: () => {
			pieces = [];
			missing.fill(0);
		},
		moveToStrip: () => {
			const size = grid.columns * grid.rows;
			if (missing.length === size) missing.fill(0);
			else missing = new Uint8Array(size);

			for (const piece of pieces) mark(piece, TAKEN);
		},
		gather: (
			spot: Spot,
			charge: number,
			now: number,
			elapsed: number,
			isLetter: IsLetter,
		) => {
			centre = spot;
			clench = Math.max((charge - CLENCH_FROM) / (1 - CLENCH_FROM), 0) ** 1.6;
			const open = SWARM.smallest + (SWARM.widest - SWARM.smallest) * charge;
			const tremble = 1 + Math.sin(now * TREMBLE.speed) * TREMBLE.size * clench;
			swarm = (open + (SWARM.clenched - open) * clench) * tremble;

			const reach = FIRST_PULL_REACH + FULL_PULL_REACH * charge ** 1.2;
			const chanceAt = (away: number) =>
				1 -
				Math.exp(
					-elapsed *
						(PULLS_PER_SECOND * (1 - away) ** 2 + EDGE_PULLS_PER_SECOND),
				);
			for (const piece of pieces) {
				if (piece.isHeld) continue;

				const far = Math.hypot(piece.at.x - spot.x, piece.at.y - spot.y);
				const isCaught = far < reach && Math.random() < chanceAt(far / reach);
				if (!isCaught) continue;

				piece.isHeld = true;
				piece.heldFor = 0;
				piece.hit = null;
			}
			for (const piece of looseLetters(reach, isLetter, chanceAt)) {
				piece.isHeld = true;
			}
		},
		release: (spot: Spot, charge: number, now: number, isLetter: IsLetter) => {
			centre = spot;
			const reach = CLICK_REACH + BLAST.reach * charge;
			const front = BLAST.frontSpeed + BLAST.chargedFrontSpeed * charge;
			const core = BLAST.core + BLAST.chargedCore * charge;
			looseLetters(reach, isLetter, (away) => 1 - away ** 2.2);

			for (const piece of pieces) {
				const far = Math.hypot(piece.at.x - spot.x, piece.at.y - spot.y);
				const isReached = piece.isHeld || far < reach;
				if (!isReached) continue;

				const strength =
					(1 + BLAST.charged * charge) / (1 + (far / core) ** 1.7);
				free(piece, 1 + charge * 0.8);
				piece.hit = {
					at: now + far / front,
					from: spot,
					push:
						(BLAST.weakest +
							Math.random() ** 0.7 * (BLAST.strongest - BLAST.weakest)) *
						strength,
					scatter: between(-BLAST.scatter, BLAST.scatter),
					direction: null,
				};
			}
			clench = 0;
		},
		letGo: () => {
			for (const piece of pieces) {
				if (piece.isHeld) free(piece, 0.5);
			}
			clench = 0;
		},
		step: (now: number) => {
			const elapsed = Math.min(now - movedAt, LONGEST_FRAME);
			movedAt = now;
			move(now, elapsed);
			pieces = pieces.filter((piece) => {
				if (!isHome(piece)) return true;

				mark(piece, 0);
				return false;
			});

			const above = grid.topRow * grid.cellHeight;
			const numbers = new Float32Array(pieces.length * NUMBERS_PER_PIECE);
			pieces.forEach(({ at, glyph, turned, scale }, index) => {
				numbers.set(
					[at.x, at.y - above, glyph, CODE_ROW, turned, scale],
					index * NUMBERS_PER_PIECE,
				);
			});

			return numbers;
		},
	};
};
