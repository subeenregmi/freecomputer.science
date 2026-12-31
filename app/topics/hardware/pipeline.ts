const STAGES = ["F", "D", "X", "M", "W"];
const FLUSHED_STAGES = 2;
const KEPT = 40;
const LOAD_WAITS = 1;

type Kind = "work" | "load" | "branch";

export type Instruction = {
	text: string;
	fetched: number;
	stall: number;
	isThrownAway: boolean;
	isWrongGuess: boolean;
};

const LOOP: [string, Kind, boolean][] = [
	["load  r1, [r7]", "load", false],
	["add   r2, r1", "work", true],
	["mul   r3, r2", "work", false],
	["load  r4, [r8]", "load", false],
	["store r3, [r9]", "work", false],
	["beq   r3, skip", "branch", false],
	["add   r5, r4", "work", false],
	["bne   r5, loop", "branch", false],
];

export const createPipeline = (wrongShare: number, random: () => number) => {
	let place = 0;
	let nextFetch = 0;
	const pipeline = {
		instructions: [] as Instruction[],
		fetchThrough: (cycle: number) => {
			while (nextFetch <= cycle) issue();
		},
	};

	const issue = () => {
		const [text, kind, usesLoad] = LOOP[place];
		place = (place + 1) % LOOP.length;

		const stall = usesLoad ? 1 : 0;
		const isWrongGuess = kind === "branch" && random() < wrongShare;
		pipeline.instructions.push({
			text,
			fetched: nextFetch,
			stall,
			isThrownAway: false,
			isWrongGuess,
		});
		nextFetch += 1 + stall;

		if (isWrongGuess) {
			for (let extra = 0; extra < FLUSHED_STAGES; extra++) {
				pipeline.instructions.push({
					text: "wrong guess",
					fetched: nextFetch,
					stall: 0,
					isThrownAway: true,
					isWrongGuess: false,
				});
				nextFetch++;
			}
		}
		pipeline.instructions = pipeline.instructions.slice(-KEPT);
	};

	return pipeline;
};

export const stageAt = (instruction: Instruction, now: number) => {
	const age = now - instruction.fetched;
	if (age < 0) return null;

	if (instruction.isThrownAway) {
		if (age < FLUSHED_STAGES) return STAGES[age];
		return age === FLUSHED_STAGES ? "x" : null;
	}
	if (instruction.stall > 0 && age === 2) return "-";

	return STAGES[age > 1 ? age - instruction.stall : age] ?? null;
};

export const cyclesPerInstruction = (wrongShare: number) => {
	const branches = LOOP.filter(([, kind]) => kind === "branch").length;
	const wasted = LOAD_WAITS + branches * wrongShare * FLUSHED_STAGES;

	return 1 + wasted / LOOP.length;
};
