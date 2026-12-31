import type { Visual } from "../pen.ts";

const LAYERS = [3, 5, 5, 2];

export const visual: Visual = ({ wide, tall, line, block, say }, time) => {
	const beat = (time * 0.5) % 2;
	const isBack = beat >= 1;
	const front = (isBack ? 2 - beat : beat) * (LAYERS.length - 0.4);
	const round = Math.floor(time * 0.25) % 8;
	const passColour = isBack ? "keyword" : "function";
	const high = Math.min(tall - 3, 19);
	const spotOf = (layer: number, node: number) => ({
		x: 3 + (layer / (LAYERS.length - 1)) * (wide - 8),
		y: ((node + 0.5) / LAYERS[layer]) * high,
	});

	LAYERS.slice(1).forEach((count, before) => {
		for (let from = 0; from < LAYERS[before]; from++) {
			for (let to = 0; to < count; to++) {
				const [start, end] = [spotOf(before, from), spotOf(before + 1, to)];
				const isHot = front > before && front < before + 1;
				const isStrong = (from * 3 + to * 5 + before + round) % 3 === 0;
				const hotColour = isHot ? passColour : "comment";

				if (isStrong || isHot)
					line(
						start.x,
						start.y,
						end.x,
						end.y,
						hotColour,
						isHot && isStrong ? 0.9 : 0.3,
					);
			}
		}
	});

	LAYERS.forEach((count, layer) => {
		for (let node = 0; node < count; node++) {
			const { x, y } = spotOf(layer, node);
			const isOn = isBack ? front <= layer : front >= layer;
			block(x - 1, y - 0.5, 4, 2, isOn ? passColour : "type", isOn ? 1 : 0.5);
		}
	});

	const loss = (2.3 * 0.62 ** round).toFixed(2);
	say(0, tall - 2, isBack ? "blame goes back" : "numbers go in", passColour);
	say(wide - 18, tall - 2, `loss ${loss}`, "string");
};
