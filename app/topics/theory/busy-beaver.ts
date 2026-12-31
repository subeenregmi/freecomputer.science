export const LAST_STEP = 47176870;
export const TAPE_CELLS = 60000;

const RULES: Record<string, [string, string]> = {
	A: ["1RB", "1LC"],
	B: ["1RC", "1RB"],
	C: ["1RD", "0LE"],
	D: ["1LA", "1LD"],
	E: ["1RH", "0LA"],
};

export const STATES = "ABCDEH";
export const HALT = STATES.indexOf("H");

const WRITES = new Uint8Array(10);
const MOVES = new Int8Array(10);
const NEXT = new Uint8Array(10);
Object.values(RULES)
	.flat()
	.forEach((rule, index) => {
		WRITES[index] = Number(rule[0]);
		MOVES[index] = rule[1] === "R" ? 1 : -1;
		NEXT[index] = STATES.indexOf(rule[2]);
	});

export type Machine = ReturnType<typeof createMachine>;

export const createMachine = () => {
	const machine = {
		tape: new Uint8Array(TAPE_CELLS),
		head: TAPE_CELLS / 2,
		state: 0,
		step: 0,
		least: TAPE_CELLS / 2,
		most: TAPE_CELLS / 2,
		advance: () => {
			const rule = machine.state * 2 + machine.tape[machine.head];

			machine.tape[machine.head] = WRITES[rule];
			machine.head += MOVES[rule];
			machine.state = NEXT[rule];
			machine.step++;
			if (machine.head < machine.least) machine.least = machine.head;
			if (machine.head > machine.most) machine.most = machine.head;
		},
	};

	return machine;
};
