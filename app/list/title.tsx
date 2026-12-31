const TALLEST_SVH_BY_LINES = [24, 18, 14, 11];
const WIDTH_VW_SHARED_BY_LETTERS = 164;

type Props = { lines: string[]; as: "h1" | "h2" };

export function Title({ lines, as: Heading }: Props) {
	const longest = Math.max(...lines.map((line) => line.length));
	const lineCount = Math.min(lines.length, TALLEST_SVH_BY_LINES.length);
	const widest = WIDTH_VW_SHARED_BY_LETTERS / longest;
	const tallest = TALLEST_SVH_BY_LINES[lineCount - 1];

	return (
		<Heading
			className="-ml-[0.04em] leading-[0.8] font-bold tracking-[-0.02em]"
			style={{ fontSize: `min(${widest}vw, ${tallest}svh)` }}
		>
			{lines.map((line) => (
				<span key={line} data-letters className="block w-fit select-none">
					{line}
				</span>
			))}
		</Heading>
	);
}
