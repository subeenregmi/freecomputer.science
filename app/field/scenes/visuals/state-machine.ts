import type { Visual } from "../pen.ts";

const MACHINE_INPUT = "100101";

const ACCEPTING_STATE = 2;
const SYMBOLS_PER_SECOND = 0.9;
const DONE_PAUSE_STEPS = 3;

const NEXT_STATE_BY_SYMBOL = [
	[1, 0],
	[1, 2],
	[1, 0],
];

export const visual: Visual = (
	{ wide, tall, frame, line, dot, say, sayMiddle, block },
	time,
) => {
	const beat = time * SYMBOLS_PER_SECOND;
	const step = Math.min(
		Math.floor(beat % (MACHINE_INPUT.length + DONE_PAUSE_STEPS)),
		MACHINE_INPUT.length,
	);

	const states = [0];
	for (const symbol of MACHINE_INPUT)
		states.push(
			NEXT_STATE_BY_SYMBOL[states[states.length - 1]][Number(symbol)],
		);

	const now = states[step];
	const xOf = (state: number) => wide * (0.14 + state * 0.36);
	const row = 5;

	for (const from of [0, 1]) {
		const isUsed = step > 0 && states[step - 1] === from && now === from + 1;
		line(
			xOf(from) + 6,
			row,
			xOf(from + 1) - 7,
			row,
			isUsed ? "string" : "comment",
		);
		dot(xOf(from + 1) - 7, row, ">", isUsed ? "string" : "comment");
		sayMiddle(
			(xOf(from) + xOf(from + 1)) / 2,
			row - 3,
			String(from),
			isUsed ? "string" : "number",
		);
	}
	for (const state of [0, 1, 2]) {
		const isNow = state === now;
		if (isNow)
			block(
				xOf(state) - 5,
				row - 2,
				10,
				5,
				state === ACCEPTING_STATE ? "function" : "string",
			);
		frame(xOf(state) - 6, row - 3, 12, 7, isNow ? "plain" : "comment");
		sayMiddle(xOf(state), row, `q${state}`, "plain");
	}

	const left = Math.floor(wide / 2 - MACHINE_INPUT.length * 2);
	[...MACHINE_INPUT].forEach((symbol, index) => {
		const isNow = index === step - 1;
		const waitingColour = index < step ? "comment" : "number";

		say(left + index * 4, 12, symbol, isNow ? "string" : waitingColour);
		if (isNow) say(left + index * 4, 14, "^", "string");
	});

	const isRead = step === MACHINE_INPUT.length;
	sayMiddle(
		wide / 2,
		Math.min(tall - 3, 18),
		isRead ? "ends in 01: accept" : "does it end in 01?",
		isRead ? "function" : "comment",
	);
};
