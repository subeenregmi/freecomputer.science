import { eased } from "../maths.ts";
import { type Visual, WIDE_PER_TALL } from "../pen.ts";

const edgeGlyph = (across: number, down: number) => {
	if (across === 0) return "-";
	if (down === 0) return "|";

	return across * down > 0 ? "/" : "\\";
};

export const visual: Visual = ({ wide, tall, dot, shaded, line }, time) => {
	const sweep = eased((1 - Math.cos(time * 0.7)) / 2) * wide;
	const inside = (x: number, y: number) => {
		const across = (x - wide / 2) / WIDE_PER_TALL / (tall / 2);
		const down = (y - tall / 2) / (tall / 2);
		const far = Math.hypot(across, down - 0.08);

		const isFace = Math.hypot(across, down) < 0.86;
		const isEye = Math.hypot(Math.abs(across) - 0.32, down + 0.22) < 0.13;
		const isMouth = far > 0.42 && far < 0.56 && down > 0.22;

		return isFace && !isEye && !isMouth ? 1 : 0;
	};

	for (let y = 0; y < tall; y++) {
		for (let x = 0; x < wide; x++) {
			const here = inside(x, y);
			if (x > sweep) {
				if (here) shaded(x, y, 0.75 - (y / tall) * 0.3, "string");
				continue;
			}

			const across = inside(x + 1, y) - inside(x - 1, y);
			const down = inside(x, y + 1) - inside(x, y - 1);
			const isEdge = across !== 0 || down !== 0;
			if (isEdge) dot(x, y, edgeGlyph(across, down), "function");
		}
	}
	line(sweep, 0, sweep, tall - 1, "plain", 0.7, "|");
};
