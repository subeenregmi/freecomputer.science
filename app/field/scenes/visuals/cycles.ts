import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const CYCLES_PER_SECOND = 3.2;
const LOOP_CYCLES = 25;
const SLOWEST_COST = 18;

const COSTS: [string, number, CodeColour][] = [
	["add ", 1, "function"],
	["imul", 3, "type"],
	["load", 5, "string"],
	["div ", SLOWEST_COST, "keyword"],
];

export const visual: Visual = ({ wide, block, say }, time) => {
	const cycle = (time * CYCLES_PER_SECOND) % LOOP_CYCLES;
	const left = 10;
	const each = (wide - left - 8) / SLOWEST_COST;

	COSTS.forEach(([name, cost, colour], row) => {
		const top = row * 5;
		const spent = Math.min(cycle, cost);
		const isDone = cycle >= cost;
		say(0, top, name, "plain");
		block(left, top, each * cost, 2, colour, 0.2);
		block(left, top, Math.max(each * spent, 1), 2, colour, isDone ? 1 : 0.75);
		say(left + each * cost + 2, top, String(cost), isDone ? colour : "comment");
	});
	say(0, 19, `cycle ${Math.min(Math.floor(cycle), SLOWEST_COST)}`, "comment");
};
