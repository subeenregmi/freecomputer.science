import { seededRandom } from "@/demo/maths.ts";
import { CONTEXT, read, softmax, vocabulary } from "./model/transformer.ts";

const WORDS_ALREADY_READ = 8;
const OPENING_TEMPERATURE = 0.5;

export const wordOf = (token: number) =>
	token === 0 ? "." : vocabulary[token];

export const oddsOf = (scores: number[], temperature: number) =>
	softmax(scores.map((score) => score / temperature))
		.map((share, token) => ({ share, token }))
		.sort((first, second) => second.share - first.share);

export const startWriter = () => {
	const random = seededRandom(7);
	const tokens = [0, vocabulary.indexOf("a")];
	const writer = {
		tokens,
		thought: read(tokens),
		picked: 0,
		choose: (temperature: number) => {
			let left = random();
			writer.picked =
				oddsOf(writer.thought.scores, temperature).find(({ share }) => {
					left -= share;
					return left <= 0;
				})?.token ?? 0;
		},
		accept: () => {
			tokens.push(writer.picked);
			tokens.splice(0, Math.max(tokens.length - CONTEXT, 0));
			writer.thought = read(tokens);
		},
	};

	for (let word = 0; word < WORDS_ALREADY_READ; word++) {
		writer.choose(OPENING_TEMPERATURE);
		writer.accept();
	}
	writer.choose(OPENING_TEMPERATURE);

	return writer;
};
