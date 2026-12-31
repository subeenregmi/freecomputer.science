const CHANNEL_STARTS = [1, 3, 5];

export const channelsOf = (hex: string) =>
	CHANNEL_STARTS.map(
		(start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255,
	);
