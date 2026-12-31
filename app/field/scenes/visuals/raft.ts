import type { CodeColour } from "@/code/highlight.ts";
import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const LOOP_SECONDS = 14;
const LEADER_FAILS_AT = 7;
const ELECTED_AT = 9;
const SECONDS_PER_WRITE = 1.7;
const MOST_WRITES_SHOWN = 7;
const WRITES_BEFORE_FAILURE = 4;
const PACKET_LAGS = [0, 0.05, 0.1];

export const visual: Visual = (
	{ wide, tall, block, say, dot, frame, sayMiddle },
	time,
) => {
	const beat = time % LOOP_SECONDS;
	const isDown = beat > LEADER_FAILS_AT;
	const isElected = beat > ELECTED_AT;
	const isVoting = isDown && !isElected;
	const leader = isElected ? 1 : 0;
	const writtenBeforeFailure =
		Math.floor(Math.min(beat, 6.9) / SECONDS_PER_WRITE) + 1;
	const writtenAfterElection = isElected
		? Math.floor((beat - ELECTED_AT) / SECONDS_PER_WRITE)
		: 0;
	const written = writtenBeforeFailure + writtenAfterElection;
	const isCopyBehind = beat % SECONDS_PER_WRITE < 0.9;
	const nodes = [
		{ x: wide * 0.5, y: 1 },
		{ x: wide * 0.16, y: tall - 10 },
		{ x: wide * 0.84, y: tall - 10 },
	];
	const isLost = (node: number) => isDown && node === 0;

	const stateOf = (
		node: number,
	): { role: string; colour: CodeColour; held: number } => {
		if (isLost(node))
			return { role: "down", colour: "comment", held: WRITES_BEFORE_FAILURE };
		if (node === leader)
			return { role: "leader", colour: "string", held: written };

		const held = Math.max(written - (isCopyBehind ? 1 : 0), 0);
		return { role: "copy", colour: "type", held };
	};

	nodes.forEach(({ x, y }, node) => {
		const { role, colour, held } = stateOf(node);

		frame(x - 9, y, 18, 6, colour, isLost(node) ? 0.4 : 1);
		sayMiddle(x, y + 1, role, colour, isLost(node) ? 0.5 : 1);
		for (let slot = 0; slot < Math.min(held, MOST_WRITES_SHOWN); slot++) {
			const slotColour = isLost(node) ? "comment" : "function";
			block(x - 7 + slot * 2, y + 4, 1, 1, slotColour, 1);
		}
	});

	const share = eased((beat % SECONDS_PER_WRITE) / 0.9);
	const sender = isVoting ? 1 : leader;
	nodes.forEach((to, node) => {
		const isTarget = node !== sender && !isLost(node);
		if (!isTarget || share >= 1) return;

		const from = nodes[sender];
		const [startY, endY] = [from.y + 3, to.y + 3];
		for (const lag of PACKET_LAGS) {
			const at = Math.max(share - lag, 0);
			dot(
				mixed(from.x, to.x, at),
				mixed(startY, endY, at),
				"@",
				isVoting ? "keyword" : "string",
				1 - lag * 6,
			);
		}
	});

	const captionNow = () => {
		if (isVoting) return "no leader: they vote";
		return isElected ? "a new leader goes on" : "the leader copies each write";
	};
	say(0, tall - 2, captionNow(), isVoting ? "keyword" : "comment");
};
