export const NAMES = [
	"you",
	"r1",
	"r2",
	"r3",
	"r4",
	"r5",
	"r6",
	"site",
] as const;

export type Name = (typeof NAMES)[number];

export const LINKS: [Name, Name, number][] = [
	["you", "r1", 9],
	["you", "r2", 6],
	["r1", "r3", 5],
	["r1", "r5", 21],
	["r2", "r3", 7],
	["r2", "r4", 12],
	["r3", "r5", 11],
	["r3", "r6", 8],
	["r4", "r6", 9],
	["r5", "site", 10],
	["r6", "site", 6],
];

export const quickestPath = (broken: Set<Name>) => {
	const times = new Map<Name, number>([["you", 0]]);
	const cameFrom = new Map<Name, Name>();
	const open = new Set(NAMES.filter((name) => !broken.has(name)));

	while (open.size > 0) {
		const [nearest] = [...open].sort(
			(first, second) =>
				(times.get(first) ?? Infinity) - (times.get(second) ?? Infinity),
		);
		const time = times.get(nearest);
		if (time === undefined) break;

		open.delete(nearest);
		for (const [from, to, cost] of LINKS) {
			let next: Name | null = null;
			if (to === nearest) next = from;
			if (from === nearest) next = to;
			const isBetter =
				next !== null &&
				open.has(next) &&
				time + cost < (times.get(next) ?? Infinity);
			if (!next || !isBetter) continue;

			times.set(next, time + cost);
			cameFrom.set(next, nearest);
		}
	}

	const path: Name[] = ["site"];
	while (cameFrom.has(path[0])) path.unshift(cameFrom.get(path[0]) as Name);

	return { path: path[0] === "you" ? path : [], time: times.get("site") ?? 0 };
};
