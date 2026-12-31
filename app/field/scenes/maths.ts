export const CELL_ASPECT = 0.59;

export const clamped = (value: number) => Math.min(Math.max(value, 0), 1);

export const eased = (value: number) => {
	const share = clamped(value);
	return share * share * (3 - 2 * share);
};

export const mixed = (from: number, to: number, share: number) =>
	from + (to - from) * share;
