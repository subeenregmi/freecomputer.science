import type { CodeColour } from "@/code/highlight.ts";
import { eased, mixed } from "../maths.ts";
import type { Visual } from "../pen.ts";

const SECONDS_PER_STEP = 2.4;
const PEOPLE = Array.from({ length: 100 }, (_, person) => person);
const PEOPLE_PER_ROW = 20;
const GATHERED_PER_ROW = 9;
const HEALTHY_MISSED_BY_TEST = 93;
const CAPTIONS = [
	"100 people",
	"10 are ill",
	"test says 18 are ill",
	"only half of them are",
];
const GATHER_STEP = CAPTIONS.length - 1;

const isIll = (person: number) => person % 10 === 3;

const isFlagged = (person: number) =>
	isIll(person) ? person !== HEALTHY_MISSED_BY_TEST : person % 11 === 4;

export const visual: Visual = ({ wide, tall, block, say }, time) => {
	const step = Math.floor(time / SECONDS_PER_STEP) % CAPTIONS.length;
	const each = Math.max(Math.min(Math.floor(wide / PEOPLE_PER_ROW), 5), 2);
	const high = Math.max(Math.floor((tall - 3) / 5), 2);
	const isGathering = step === GATHER_STEP;
	const gather = isGathering ? eased(((time / SECONDS_PER_STEP) % 1) * 1.8) : 0;

	const flaggedIllFirst = PEOPLE.filter(isFlagged).toSorted(
		(one, other) => Number(isIll(other)) - Number(isIll(one)),
	);
	const flaggedDrawnLast = PEOPLE.toSorted(
		(one, other) => Number(isFlagged(one)) - Number(isFlagged(other)),
	);
	const colourOf = (person: number): CodeColour => {
		if (step > 0 && isIll(person)) return "keyword";
		return step > 1 && isFlagged(person) ? "string" : "type";
	};

	for (const person of flaggedDrawnLast) {
		const column = person % PEOPLE_PER_ROW;
		const row = Math.floor(person / PEOPLE_PER_ROW);
		const place = flaggedIllFirst.indexOf(person);
		const share = place < 0 ? 0 : gather;
		const x = mixed(
			column * each,
			(place % GATHERED_PER_ROW) * each * 2,
			share,
		);
		const y = mixed(
			row * high,
			Math.floor(place / GATHERED_PER_ROW) * high * 2,
			share,
		);
		const isKept = step < 2 || isFlagged(person);

		block(x, y, each - 1, high - 1, colourOf(person), isKept ? 1 : 0.12);
	}

	say(0, tall - 2, CAPTIONS[step], isGathering ? "keyword" : "plain");
};
