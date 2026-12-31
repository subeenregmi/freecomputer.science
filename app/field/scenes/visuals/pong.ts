import type { Visual } from "../pen.ts";

const BALL_SPEED = 27;
const RALLIES_PER_MATCH = 24;

const bounced = (value: number, room: number) => {
	const turn = ((value % (room * 2)) + room * 2) % (room * 2);
	return turn < room ? turn : room * 2 - turn;
};

export const visual: Visual = ({ wide, tall, block, say }, time) => {
	const high = tall - 5;
	const reach = wide - 12;
	const x = 5 + bounced(time * BALL_SPEED, reach);
	const y = 4 + bounced(time * 9.3 + 3, high - 1);
	const crossings = Math.floor((time * BALL_SPEED) / reach);
	const isGoingRight = crossings % 2 === 0;
	const rally = crossings % RALLIES_PER_MATCH;

	const paddleTop = (isLeft: boolean) => {
		const isWaiting = isLeft === isGoingRight;
		const aim = isWaiting ? 4 + high / 2 + Math.sin(time * 1.4) * 2 : y;

		return Math.min(Math.max(aim - 2, 4), tall - 5);
	};

	for (let row = 4; row < tall; row += 2)
		block(wide / 2, row, 1, 1, "comment", 0.6);
	block(1, paddleTop(true), 2, 5, "type");
	block(wide - 3, paddleTop(false), 2, 5, "keyword");
	block(x, y, 2, 1, "string");
	say(wide / 2 - 12, 0, String(Math.floor(rally / 3)), "type");
	say(wide / 2 + 9, 0, String(Math.floor(rally / 4)), "keyword");
};
