import type { CodeColour } from "@/code/highlight.ts";
import { type Visual, WIDE_PER_TALL } from "../pen.ts";

const SHADER_COLOURS: CodeColour[] = [
	"keyword",
	"parameter",
	"string",
	"function",
	"type",
	"number",
];

export const visual: Visual = ({ wide, tall, shaded }, time) => {
	for (let row = 0; row < tall; row++) {
		for (let column = 0; column < wide; column++) {
			const x = (column - wide / 2) / WIDE_PER_TALL / tall;
			const y = (row - tall / 2) / tall;
			const far = Math.hypot(x, y);
			const angle = Math.atan2(y, x);
			const wave = Math.sin(
				far * 16 - time * 2.2 + Math.sin(angle * 3 + time * 0.6) * 1.6,
			);
			const hue = Math.floor(
				((angle / Math.PI + 1) * 3 + far * 3 + time * 0.35) %
					SHADER_COLOURS.length,
			);
			shaded(column, row, 0.5 + wave * 0.5, SHADER_COLOURS[hue]);
		}
	}
};
