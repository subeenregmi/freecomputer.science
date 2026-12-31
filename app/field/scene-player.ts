import { BIG_SCALE } from "./atlas.ts";
import type { Placed } from "./page-reader.ts";
import { loadScene } from "./scenes/index.ts";
import type { Scene } from "./scenes/scene.ts";
import { createSheet, type Paper } from "./sheet.ts";
import type { Grid } from "./strip.ts";

export const STILL_SECONDS = 12;

const LOAD_AHEAD_SCREENS = 1;

type Playing = { scene: Scene; start: number };

const scaleOf = ({ element, width }: Placed) =>
	width / BIG_SCALE < Number(element.dataset.columns) ? 1 : BIG_SCALE;

export const createScenePlayer = (grid: Grid, onLoad: () => void) => {
	const loaded = new Map<string, (() => Scene) | null>();
	const playing = new WeakMap<Element, Playing>();
	let paper: Paper = { cells: new Uint8Array(0), columns: 0, rows: 0 };

	const load = async (name: string) => {
		if (loaded.has(name)) return;

		loaded.set(name, null);
		const makeScene = await loadScene(name);
		if (!makeScene) return;

		loaded.set(name, makeScene);
		onLoad();
	};

	const playingAt = ({ element }: Placed, clock: number) => {
		const known = playing.get(element);
		if (known) return known;

		const makeScene = loaded.get(element.dataset.scene ?? "");
		if (!makeScene) return null;

		const started = { scene: makeScene(), start: clock };
		playing.set(element, started);

		return started;
	};

	return {
		resize: () => {
			const { columns, rows } = grid;
			paper = { cells: new Uint8Array(columns * rows * 4), columns, rows };
		},
		loadNearby: () => {
			const reach = innerHeight * LOAD_AHEAD_SCREENS;
			const drawings = document.querySelectorAll<HTMLElement>("[data-scene]");

			for (const drawing of drawings) {
				const { top, bottom } = drawing.getBoundingClientRect();
				const isNear = bottom > -reach && top < innerHeight + reach;
				if (isNear) load(drawing.dataset.scene ?? "");
			}
		},
		play: (placed: Placed[], clock: number, isStill: boolean) => {
			paper.cells.fill(0);

			for (const spot of placed) {
				const play = playingAt(spot, clock);
				if (!play) continue;

				const time = isStill ? STILL_SECONDS : clock - play.start;
				const value = spot.element.dataset.value ?? "";
				play.scene.draw(createSheet(paper, spot, scaleOf(spot)), {
					time,
					value,
				});
			}

			return paper.cells;
		},
	};
};
