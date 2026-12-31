export const CODE_COLOURS = {
	plain: "#f7f1ff",
	comment: "#8b888f",
	string: "#fce566",
	keyword: "#fc618d",
	number: "#948ae3",
	function: "#7bd88f",
	type: "#5ad4e6",
	parameter: "#fd9353",
};

export type CodeColour = keyof typeof CODE_COLOURS;

export const CODE_COLOUR_NAMES = Object.keys(CODE_COLOURS) as CodeColour[];

export type CodePiece = { text: string; colour: CodeColour };

const words = (list: string) => list.replaceAll(" ", "|");

const KEYWORDS = words(
	"abstract async await break case catch class continue def defer define do else enum export extends extern fn for from fun func function if import in layout match module mut new package proc endp return static switch then throw try uniform while with yield CHIP PARTS IN OUT",
);
const SQL_WORDS = words(
	"SELECT FROM WHERE LIMIT CREATE TABLE PRIMARY KEY NOT NULL OR AND ORDER BY INSERT INTO VALUES JOIN ON GET",
);
const TYPES = words(
	"auto bool char color const double float int let long template u32 uint64 unsigned var vec2 vec3 vec4 void SERIAL VARCHAR self",
);
const INSTRUCTIONS = words(
	"add call cmp div global imul inc jne lea mov ret sub xor LDA ADD OUT HLT LEA",
);

const PATTERN = new RegExp(
	[
		String.raw`(?<comment>\/\/.*|(?<=^\s*|\s)(?:#|--|;)\s.*)`,
		String.raw`(?<string>"""|b?"[^"]*"?|(?<!\w)'[^']*')`,
		String.raw`(?<function>(?<=^\$ )\S+|(?<=^\s*)[\w.-]+(?:\(\w+\))?!?(?=:(?:\s|$))|[A-Za-z_][\w]*!?(?=\())`,
		String.raw`(?<keyword>^(?:\$|>>>|>|nix-repl>)(?=\s)|(?<=^\s*(?:\d+\s+)?)(?:${INSTRUCTIONS})(?=\s*$|\s+[\w\[])|\b(?:${KEYWORDS}|${SQL_WORDS})\b|#\w+|(?<=^\s*<|<\/)\w+(?=>)|[=!<>]=|=>|->|&&|\|\|)`,
		String.raw`(?<parameter>\b[a-z_]\w*(?==[^=\s])|(?<=[(,]\s*)[a-z_]\w*(?=:\s))`,
		String.raw`(?<type>\b(?:${TYPES})\b|\b[A-Z]\w*[a-z]\w*)`,
		String.raw`(?<number>\b(?:0x[\da-fA-F]+|\d[\d,._]*\d|\d)(?![A-Za-z_]))`,
	].join("|"),
	"g",
);

const CODE_SIGN = new RegExp(
	[
		String.raw`[(){}[\]=;<>|"$&*+\\]`,
		String.raw`\b[A-Z]{2}`,
		String.raw`^\s*(?:#|;|\/\/)`,
		String.raw`^\s*(?:${INSTRUCTIONS})\b`,
		String.raw`^\s*(?:${KEYWORDS})\b.*:$`,
		String.raw`^\s*\w+\s+\w+$`,
	].join("|"),
);
const LABELLED = /^(\s*[\w.-]+(?:\(\w+\))?!?)(:\s.*)$/;

export const codePieces = (line: string): CodePiece[] => {
	const [, label = "", rest = line] = LABELLED.exec(line) ?? [];
	if (!CODE_SIGN.test(rest)) {
		return [
			{ text: label, colour: "function" },
			{ text: rest, colour: "plain" },
		];
	}

	const pieces: CodePiece[] = [];
	let end = 0;

	for (const { 0: text, index, groups = {} } of line.matchAll(PATTERN)) {
		const [colour = "plain"] = Object.keys(groups).filter(
			(name) => groups[name],
		);
		if (index > end)
			pieces.push({ text: line.slice(end, index), colour: "plain" });
		pieces.push({ text, colour: colour as CodeColour });
		end = index + text.length;
	}
	if (end < line.length)
		pieces.push({ text: line.slice(end), colour: "plain" });

	return pieces;
};
