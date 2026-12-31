type Part = "check" | "rest" | "first" | "second" | "answer";
type Language = { lines: string[]; at: Record<Part, number> };
export type Step = { part: Part; a: number; b: number; rest: number | null };

export const LANGUAGES: Record<string, Language> = {
	Python: {
		lines: [
			"def gcd(a, b):",
			"    while b != 0:",
			"        rest = a % b",
			"        a = b",
			"        b = rest",
			"    return a",
		],
		at: { check: 1, rest: 2, first: 3, second: 4, answer: 5 },
	},
	JavaScript: {
		lines: [
			"function gcd(a, b) {",
			"  while (b !== 0) {",
			"    [a, b] = [b, a % b];",
			"  }",
			"  return a;",
			"}",
		],
		at: { check: 1, rest: 2, first: 2, second: 2, answer: 4 },
	},
	C: {
		lines: [
			"int gcd(int a, int b) {",
			"  while (b != 0) {",
			"    int rest = a % b;",
			"    a = b;",
			"    b = rest;",
			"  }",
			"  return a;",
			"}",
		],
		at: { check: 1, rest: 2, first: 3, second: 4, answer: 6 },
	},
	Go: {
		lines: [
			"func gcd(a, b int) int {",
			"  for b != 0 {",
			"    a, b = b, a%b",
			"  }",
			"  return a",
			"}",
		],
		at: { check: 1, rest: 2, first: 2, second: 2, answer: 4 },
	},
	Rust: {
		lines: [
			"fn gcd(mut a: u32, mut b: u32) -> u32 {",
			"  while b != 0 {",
			"    (a, b) = (b, a % b);",
			"  }",
			"  a",
			"}",
		],
		at: { check: 1, rest: 2, first: 2, second: 2, answer: 4 },
	},
	Haskell: {
		lines: [
			"divisor :: Int -> Int -> Int",
			"divisor a 0 = a",
			"divisor a b = divisor b (a `mod` b)",
		],
		at: { check: 2, rest: 2, first: 2, second: 2, answer: 1 },
	},
};

export const stepsFor = (first: number, second: number) => {
	const steps: Step[] = [];
	let a = first;
	let b = second;

	while (b !== 0) {
		const rest = a % b;
		steps.push({ part: "check", a, b, rest: null });
		steps.push({ part: "rest", a, b, rest });
		steps.push({ part: "first", a: b, b, rest });
		steps.push({ part: "second", a: b, b: rest, rest });
		a = b;
		b = rest;
	}
	steps.push({ part: "check", a, b, rest: null });
	steps.push({ part: "answer", a, b, rest: null });

	return steps;
};
