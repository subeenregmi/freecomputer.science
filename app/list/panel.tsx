import type { Entry } from "@/list.server.ts";

const MARGIN_COLUMNS = 1;
export const FINE_COLUMNS = 400;

type Props = { entry: Entry; className: string };

export function Panel({ entry, className }: Props) {
	const { kind, show = "", visual, teacher = "teaching" } = entry;
	if (!show && !visual) return null;

	const isFine = visual !== undefined || kind === "course";
	const longest = Math.max(...show.split("\n").map((line) => line.length));

	return (
		<div
			aria-hidden="true"
			data-scene={["panel", kind, visual ?? "", teacher].join(":")}
			data-value={show}
			data-columns={isFine ? FINE_COLUMNS : longest + MARGIN_COLUMNS}
			className={className}
		/>
	);
}
