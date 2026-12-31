import { eased } from "../maths.ts";
import { type Visual, WIDE_PER_TALL } from "../pen.ts";

const CALLS = "ABBABAAB";

const ENTERS = "ABABBAAB";
const SECONDS_PER_ROUND = 3.2;
const ANSWERED_AT = 0.45;

const sideOf = (path: string) => (path === "A" ? -1 : 1);

export const visual: Visual = ({ wide, tall, ring, block, say }, time) => {
	const beat = time / SECONDS_PER_ROUND;
	const round = Math.floor(beat) % CALLS.length;
	const share = beat % 1;
	const down = Math.min(tall / 2 - 2, 8);
	const across = down * WIDE_PER_TALL;
	const [x, y] = [across + 3, tall / 2 - 1];
	const [enters, leaves] = [sideOf(ENTERS[round]), sideOf(CALLS[round])];
	const isAnswered = share > ANSWERED_AT;
	const inward = eased(share * 2.6);
	const outward = eased((share - 0.5) * 2.4);
	const turn = outward > 0 ? leaves * (1 - outward) : enters * inward;

	ring(x, y, across, down, "#", "comment", 0.6);
	block(x - 2, y - down - 1, 4, 3, "keyword");
	block(x - 3, y + down - 1, 6, 3, "plain", 0);
	say(x - across + 3, y, "A", leaves < 0 && isAnswered ? "string" : "comment");
	say(x + across - 5, y, "B", leaves > 0 && isAnswered ? "string" : "comment");

	const angle = Math.PI / 2 - turn * Math.PI * -0.92;
	block(
		x + Math.cos(angle) * across - 1,
		y + Math.sin(angle) * down,
		3,
		2,
		"function",
	);

	const left = Math.min(x + across + 5, wide - 22);
	say(left, 2, isAnswered ? `come by ${CALLS[round]}` : "goes in", "string");
	say(left, 6, `round ${round + 1}`, "plain");
	say(left, 9, "luck so far", "comment");
	say(left, 11, `1 in ${2 ** (round + 1)}`, "function");
};
