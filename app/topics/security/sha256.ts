export const ROUNDS = 64;
export const WORDS = 8;
export const LONGEST_MESSAGE = 55;
const BLOCK_BYTES = 64;
const BLOCK_WORDS = 16;
const END_OF_MESSAGE = 0x80;

const primes = (count: number) => {
	const found: number[] = [];
	for (let candidate = 2; found.length < count; candidate++) {
		if (found.every((prime) => candidate % prime !== 0)) found.push(candidate);
	}
	return found;
};

const fraction = (value: number) =>
	Math.floor((value - Math.floor(value)) * 2 ** 32) >>> 0;

const ROUND_KEYS = primes(ROUNDS).map((prime) => fraction(Math.cbrt(prime)));
const START = primes(WORDS).map((prime) => fraction(Math.sqrt(prime)));

const turned = (word: number, by: number) =>
	(word >>> by) | (word << (32 - by));

const padded = (message: Uint8Array) => {
	const block = new Uint8Array(BLOCK_BYTES);
	block.set(message);
	block[message.length] = END_OF_MESSAGE;
	new DataView(block.buffer).setUint32(BLOCK_BYTES - 4, message.length * 8);

	return new DataView(block.buffer);
};

const scheduleOf = (message: Uint8Array) => {
	const block = padded(message);
	const words = Array.from({ length: BLOCK_WORDS }, (_, index) =>
		block.getUint32(index * 4),
	);
	for (let index = BLOCK_WORDS; index < ROUNDS; index++) {
		const early = words[index - 15];
		const late = words[index - 2];
		const mixedEarly = turned(early, 7) ^ turned(early, 18) ^ (early >>> 3);
		const mixedLate = turned(late, 17) ^ turned(late, 19) ^ (late >>> 10);
		words[index] =
			(words[index - 16] + mixedEarly + words[index - 7] + mixedLate) >>> 0;
	}

	return words;
};

export const statesOf = (message: Uint8Array) => {
	const words = scheduleOf(message);
	const states = [START];

	for (let round = 0; round < ROUNDS; round++) {
		const [a, b, c, d, e, f, g, h] = states[round];
		const mixedE = turned(e, 6) ^ turned(e, 11) ^ turned(e, 25);
		const choice = (e & f) ^ (~e & g);
		const first =
			(h + mixedE + choice + ROUND_KEYS[round] + words[round]) >>> 0;
		const mixedA = turned(a, 2) ^ turned(a, 13) ^ turned(a, 22);
		const majority = (a & b) ^ (a & c) ^ (b & c);

		states.push([
			(first + mixedA + majority) >>> 0,
			a,
			b,
			c,
			(d + first) >>> 0,
			e,
			f,
			g,
		]);
	}
	const digest = states[ROUNDS].map(
		(word, index) => (word + START[index]) >>> 0,
	);

	return [...states, digest];
};
