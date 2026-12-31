import type { CodeColour } from "@/code/highlight.ts";
import { clamped } from "../maths.ts";
import type { Visual } from "../pen.ts";

const LOOP_SECONDS = 14;
const CONTEST_SECONDS = 11;

const TEAMS: [string, CodeColour, number, number][] = [
	["0xcafe", "keyword", 0.62, 1.1],
	["rop", "string", 0.95, 0.7],
	["nullptr", "type", 0.8, 1.9],
	["segv", "function", 0.7, 2.6],
];

export const visual: Visual = ({ wide, block, say }, time) => {
	const played = clamped((time % LOOP_SECONDS) / CONTEST_SECONDS);
	const scores = TEAMS.map(
		([, , speed, wobble], team) =>
			played * speed +
			Math.sin(played * 9 + wobble) * 0.09 * played +
			(1 - played) * 0.02 * (TEAMS.length - team),
	);

	TEAMS.forEach(([name, colour], team) => {
		const place = scores.reduce(
			(sum, score) => sum + 1 / (1 + Math.exp((scores[team] - score) * 220)),
			-0.5,
		);
		const top = place * 5;
		const points = Math.round(scores[team] * 40) * 100;

		say(0, top, name, colour);
		block(16, top, Math.max(scores[team] * (wide - 28), 1), 2, colour);
		say(wide - 9, top, String(points), "plain");
	});
};
