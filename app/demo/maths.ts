export type Point = { x: number; y: number };

export const mixed = (from: number, to: number, share: number) =>
	from + (to - from) * share;

export const mixedPoint = (from: Point, to: Point, share: number): Point => ({
	x: mixed(from.x, to.x, share),
	y: mixed(from.y, to.y, share),
});

export const eased = (share: number) => {
	const inside = Math.min(Math.max(share, 0), 1);
	return inside * inside * (3 - 2 * inside);
};

export const seededRandom = (seed: number) => {
	let state = seed;

	return () => {
		state = (state * 1664525 + 1013904223) % 4294967296;
		return state / 4294967296;
	};
};
