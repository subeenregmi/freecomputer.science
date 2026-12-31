import type { CodeColour } from "@/code/highlight.ts";
import { eased } from "../maths.ts";
import type { Visual } from "../pen.ts";

const MOST_WAVES = 5;
const SECONDS_PER_WAVE = 2.2;
const WAVE_COLOURS: CodeColour[] = [
	"type",
	"function",
	"string",
	"parameter",
	"keyword",
];

export const visual: Visual = ({ wide, tall, dot, line, say }, time) => {
	const waves = 1 + (Math.floor(time / SECONDS_PER_WAVE) % MOST_WAVES);
	const share = eased(((time / SECONDS_PER_WAVE) % 1) * 2);

	const heightAt = (wave: number, x: number) => {
		const speed = wave * 2 + 1;
		return (
			Math.sin((x / wide) * Math.PI * 4 * speed - time * 1.4 * speed) / speed
		);
	};

	const strengthOf = (wave: number) => (wave < waves - 1 ? 1 : share);

	const high = tall * 0.25;
	const middle = high + 1;
	const lowest = middle + high + 2;
	const gap = (tall - 5 - lowest) / (MOST_WAVES - 1);

	for (let wave = 0; wave < waves; wave++) {
		const row = lowest + wave * gap;
		for (let x = 0; x < wide; x++) {
			dot(
				x,
				row + heightAt(wave, x) * 1.6 * strengthOf(wave),
				".",
				WAVE_COLOURS[wave],
				0.75,
			);
		}
	}

	let before: number | null = null;
	for (let x = 0; x < wide; x++) {
		let sum = 0;
		for (let wave = 0; wave < waves; wave++)
			sum += heightAt(wave, x) * strengthOf(wave);
		const y = Math.round(middle - sum * high * 0.95);
		const from = before ?? y;
		line(x, Math.min(from, y), x, Math.max(from, y), "plain", 1, "#");
		before = y;
	}

	say(
		0,
		tall - 2,
		`${waves} ${waves === 1 ? "wave" : "waves, added up"}`,
		WAVE_COLOURS[waves - 1],
	);
};
