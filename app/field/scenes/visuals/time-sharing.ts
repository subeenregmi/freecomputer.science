import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const SLICES = "AABBCABCCABBACAB";

const SLICES_PER_SECOND = 1.6;
const SLICE_WIDE = 5;

const SLICE_COLOURS: Record<string, CodeColour> = {
	A: "string",
	B: "type",
	C: "keyword",
};

export const visual: Visual = ({ wide, block, say, frame }, time) => {
	const beat = time * SLICES_PER_SECOND;
	const now = Math.floor(beat);
	const left = 6;
	const shown = Math.floor((wide - left) / SLICE_WIDE);
	const running = SLICES[now % SLICES.length];

	["A", "B", "C"].forEach((name, row) => {
		const top = row * 4;
		say(0, top, name, name === running ? SLICE_COLOURS[name] : "comment");
		for (let slot = 0; slot < shown; slot++) {
			const at = now - shown + 1 + slot;
			const isMine = at >= 0 && SLICES[at % SLICES.length] === name;
			if (!isMine) continue;

			const share = at === now ? beat % 1 : 1;
			block(
				left + slot * SLICE_WIDE,
				top,
				Math.max(SLICE_WIDE * share, 1),
				2,
				SLICE_COLOURS[name],
				at === now ? 1 : 0.55,
			);
		}
	});

	frame(0, 13, 14, 7, "plain", 0.6);
	block(2, 14, 10, 5, SLICE_COLOURS[running]);
	say(17, 14, "one CPU", "plain");
	say(17, 17, `running ${running}`, SLICE_COLOURS[running]);
};
