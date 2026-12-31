import model from "./weights.json";

export const vocabulary: string[] = model.vocab;

const WIDTH = 32;
export const HEADS = 2;
export const LAYERS = 2;
export const CONTEXT = 12;
const HEAD_WIDTH = WIDTH / HEADS;

const bytes = Uint8Array.from(atob(model.weights), (letter) =>
	letter.charCodeAt(0),
);
const weights = Object.fromEntries(
	Object.entries(model.tensors).map(([name, [start, length, step]]) => [
		name,
		Float32Array.from(
			new Int8Array(bytes.buffer, start, length),
			(value) => value * step,
		),
	]),
);

const times = (matrix: Float32Array, vector: Float32Array) =>
	Float32Array.from({ length: matrix.length / vector.length }, (_, row) =>
		vector.reduce(
			(sum, value, column) =>
				sum + value * matrix[row * vector.length + column],
			0,
		),
	);

const plus = (first: Float32Array, second: Float32Array) =>
	first.map((value, index) => value + second[index]);

const normalised = (vector: Float32Array, name: string) => {
	const mean = vector.reduce((sum, value) => sum + value, 0) / vector.length;
	const variance =
		vector.reduce((sum, value) => sum + (value - mean) ** 2, 0) / vector.length;
	const spread = Math.sqrt(variance + 1e-5);

	return vector.map(
		(value, index) =>
			((value - mean) / spread) * weights[name][index] +
			weights[`${name}Bias`][index],
	);
};

export const softmax = (scores: number[]) => {
	const highest = Math.max(...scores);
	const powers = scores.map((score) => Math.exp(score - highest));
	const total = powers.reduce((sum, power) => sum + power, 0);

	return powers.map((power) => power / total);
};

const attended = (layer: number, words: Float32Array[]) => {
	const inputs = words.map((word) => normalised(word, `${layer}.n1`));
	const [queries, keys, values] = ["q", "k", "v"].map((part) =>
		inputs.map((input) => times(weights[`${layer}.${part}`], input)),
	);
	const attention: number[][][] = [];

	const outputs = words.map(() => new Float32Array(WIDTH));
	for (let head = 0; head < HEADS; head++) {
		const start = head * HEAD_WIDTH;
		const slice = (vector: Float32Array) =>
			vector.subarray(start, start + HEAD_WIDTH);

		attention[head] = queries.map((query, now) => {
			const scores = keys
				.slice(0, now + 1)
				.map(
					(key) => times(slice(key), slice(query))[0] / Math.sqrt(HEAD_WIDTH),
				);
			const shares = softmax(scores);

			shares.forEach((share, earlier) => {
				slice(values[earlier]).forEach((value, index) => {
					outputs[now][start + index] += value * share;
				});
			});

			return shares;
		});
	}

	return {
		attention,
		words: words.map((word, now) =>
			plus(word, times(weights[`${layer}.o`], outputs[now])),
		),
	};
};

export const read = (tokens: number[]) => {
	let words = tokens.map((token, place) =>
		plus(
			weights.tok.subarray(token * WIDTH, (token + 1) * WIDTH),
			weights.pos.subarray(place * WIDTH, (place + 1) * WIDTH),
		),
	);
	const attention: number[][][][] = [];
	const stages = [words];

	for (let layer = 0; layer < LAYERS; layer++) {
		const seen = attended(layer, words);
		attention[layer] = seen.attention;
		stages.push(seen.words);
		words = seen.words.map((word) => {
			const widened = plus(
				times(weights[`${layer}.up`], normalised(word, `${layer}.n2`)),
				weights[`${layer}.upBias`],
			).map((value) => Math.max(value, 0));

			return plus(
				word,
				plus(
					times(weights[`${layer}.down`], widened),
					weights[`${layer}.downBias`],
				),
			);
		});
		stages.push(words);
	}

	const last = normalised(words[words.length - 1], "norm");

	return { attention, stages, scores: [...times(weights.tok, last)] };
};
