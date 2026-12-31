type Token = { text: string; start: number };
export type Node = { text: string; token: Token; children: Node[] };
export type Compiled = { tokens: Token[]; tree: Node; order: Node[] };

export class CompileProblem extends Error {
	at: number;

	constructor(message: string, at: number) {
		super(message);
		this.at = at;
	}
}

const tokensOf = (source: string) => {
	const tokens: Token[] = [];
	for (const match of source.matchAll(/\s*(\d+(?:\.\d+)?|.)/g)) {
		const [whole, text] = match;
		if (text.trim() === "") continue;

		tokens.push({ text, start: match.index + whole.length - text.length });
	}

	return tokens;
};

export const compiled = (source: string): Compiled => {
	const tokens = tokensOf(source);
	const order: Node[] = [];
	let position = 0;
	const peek = () => tokens[position]?.text;

	const build = (token: Token, children: Node[]): Node => {
		const node = { text: token.text, token, children };
		order.push(node);
		return node;
	};

	const atom = (): Node => {
		const token = tokens[position++];
		if (!token)
			throw new CompileProblem("expected a number here", source.length);

		if (/^\d/.test(token.text)) return build(token, []);
		if (token.text === "(") {
			const inside = sum();
			if (peek() !== ")") {
				throw new CompileProblem(
					"expected a closing )",
					tokens[position]?.start ?? source.length,
				);
			}
			position++;
			return inside;
		}

		throw new CompileProblem(`did not expect ${token.text} here`, token.start);
	};

	const chain = (operators: string, next: () => Node) => (): Node => {
		let left = next();
		while (peek() && operators.includes(peek())) {
			const operator = tokens[position++];
			left = build(operator, [left, next()]);
		}
		return left;
	};
	const product = chain("*/", atom);
	const sum = chain("+-", product);

	const tree = sum();
	const extra = tokens[position];
	if (extra) {
		throw new CompileProblem(`did not expect ${extra.text} here`, extra.start);
	}

	const { values } = run(order);
	const zeroDivision = order.find(
		({ text, children }) => text === "/" && values.get(children[1]) === 0,
	);
	if (zeroDivision) {
		throw new CompileProblem("cannot divide by zero", zeroDivision.token.start);
	}

	return { tokens, tree, order };
};

const OPERATIONS: Record<string, [string, (a: number, b: number) => number]> = {
	"+": ["add", (a, b) => a + b],
	"-": ["sub", (a, b) => a - b],
	"*": ["mul", (a, b) => a * b],
	"/": ["div", (a, b) => a / b],
};

export const instructionOf = ({ text }: Node) =>
	OPERATIONS[text]?.[0] ?? `push ${text}`;

export const run = (instructions: Node[]) => {
	const values = new Map<Node, number>();
	const stack: number[] = [];

	for (const node of instructions) {
		const operation = OPERATIONS[node.text];
		const [first, second] = operation ? stack.splice(-2) : [0, 0];
		const result = operation ? operation[1](first, second) : Number(node.text);

		values.set(node, result);
		stack.push(result);
	}

	return { values, stack };
};

export const depthOf = (node: Node): number =>
	1 + Math.max(0, ...node.children.map(depthOf));
