import { NARROW } from "@/demo/cells.ts";
import {
	cellCentre,
	elbow,
	fillBox,
	statusTop,
	write,
	writeStatus,
} from "@/demo/draw.ts";
import { eased, mixed } from "@/demo/maths.ts";
import type { Demo, Surface } from "@/demo/surface.ts";
import { HEADS, LAYERS } from "./model/transformer.ts";
import { oddsOf, startWriter, wordOf } from "./writer.ts";

const SECONDS_PER_WORD = 11;
const MOST_BARS = 5;
const LOUDEST = [0.9, 1.6, 2.4, 2.6, 3.4];
const STRONG_LOOK = 0.15;
const FINISHED_SHARE = 0.8;
const COLDEST = 0.05;
const WORDS_READ_PER_PHASE = 6.4;
const FIRST_ROW = 3;
const LOOK_ROW = 5;
const SLOT_COLUMNS = 11;
const GUESS_COLUMNS = 27;
const OTHER_GUESSES = 4;
const STEPS = [
	{ name: "1 READ", from: 0, to: 0.16 },
	{ name: "2 LOOK BACK", from: 0.16, to: 0.44 },
	{ name: "3 THINK", from: 0.44, to: 0.6 },
	{ name: "4 GUESS", from: 0.6, to: 0.82 },
	{ name: "5 REPEAT", from: 0.82, to: 1 },
];
const [, LOOKING, THINKING, GUESSING, REPEATING] = STEPS.keys();

type Writer = ReturnType<typeof startWriter>;
type Odds = ReturnType<typeof oddsOf>;
type Look = { index: number; share: number };

type Scene = {
	surface: Surface;
	writer: Writer;
	phase: number;
	active: number;
	shareOf: (step: number) => number;
	isNarrow: boolean;
	shownWords: number;
	first: number;
	spacing: number;
	wordColumn: (index: number) => number;
	outColumns: number;
	outLeft: number;
	bottom: number;
	baseRow: number;
	bars: number;
};

const sceneOf = (surface: Surface, writer: Writer, phase: number): Scene => {
	const { width, cell, columns } = surface;
	const isNarrow = width < NARROW;
	const active = Math.max(
		STEPS.findIndex(({ to }) => phase < to),
		0,
	);
	const shownWords = Math.min(isNarrow ? 4 : 6, writer.tokens.length);
	const outColumns = isNarrow ? 0 : GUESS_COLUMNS;
	const spacing = Math.floor(
		(columns - outColumns - (isNarrow ? SLOT_COLUMNS : 2)) / shownWords,
	);
	const bottom = statusTop(surface);
	const bottomRow = Math.floor(bottom / cell.height);

	return {
		surface,
		writer,
		phase,
		active,
		shareOf: (step) =>
			eased((phase - STEPS[step].from) / (STEPS[step].to - STEPS[step].from)),
		isNarrow,
		shownWords,
		first: writer.tokens.length - shownWords,
		spacing,
		wordColumn: (index) => index * spacing + 1,
		outColumns,
		outLeft: isNarrow ? columns - SLOT_COLUMNS : columns - outColumns + 1,
		bottom,
		baseRow: isNarrow ? Math.floor(bottomRow * 0.66) : bottomRow - 2,
		bars: Math.max(Math.min(Math.floor((spacing - 4) / 2), MOST_BARS), 2),
	};
};

const drawSteps = ({ surface, isNarrow, active }: Scene) => {
	const { cell } = surface;
	let column = 0;

	STEPS.forEach(({ name }, index) => {
		const full = ` ${name} `;
		if (index === active) {
			fillBox(
				surface,
				column * cell.width,
				0,
				full.length * cell.width,
				cell.height,
				"accent",
			);
			write(surface, full, ...cellCentre(surface, column, 0), {
				colour: "deep",
			});
			column += full.length + 2;
			return;
		}

		const label = isNarrow ? name.slice(0, 1) : full;
		write(surface, label, ...cellCentre(surface, column, 0), {
			alpha: index < active ? 0.8 : 0.4,
		});
		column += label.length + 2;
	});
};

const drawWords = (scene: Scene) => {
	const { surface, writer, isNarrow, shownWords, first, phase, active } = scene;
	const { cell, columns } = surface;
	const hidden = writer.tokens.slice(1, first).map(wordOf).join(" ");
	const heading =
		isNarrow && hidden !== ""
			? `...${hidden.slice(-(columns - SLOT_COLUMNS - 6))}`
			: "words in";

	write(surface, heading, ...cellCentre(surface, 1, FIRST_ROW - 1), {
		alpha: 0.6,
	});
	for (let index = 0; index < shownWords; index++) {
		const token = writer.tokens[first + index];
		const label = ` ${wordOf(token).slice(0, scene.spacing - 3)} `;
		const isLast = index === shownWords - 1;
		const isRead = phase * WORDS_READ_PER_PHASE * shownWords > index;
		const isLit = isLast && active > 0;
		const column = scene.wordColumn(index);

		fillBox(
			surface,
			column * cell.width,
			FIRST_ROW * cell.height,
			label.length * cell.width,
			cell.height,
			isLit ? "accent" : "white",
			isRead ? 1 : 0.86,
		);
		write(surface, label, ...cellCentre(surface, column, FIRST_ROW), {
			colour: "deep",
		});
	}
};

const slotOf = ({ writer, active }: Scene) =>
	active <= THINKING + 1 ? " ??? " : ` ${wordOf(writer.picked)} `;

const drawSlot = (scene: Scene) => {
	const { surface, outLeft, active } = scene;
	const { cell } = surface;
	const slot = slotOf(scene);
	const isLit = active === REPEATING;

	fillBox(
		surface,
		outLeft * cell.width,
		FIRST_ROW * cell.height,
		slot.length * cell.width,
		cell.height,
		isLit ? "accent" : "ink",
		isLit ? 1 : 0.3,
	);
	write(surface, slot, ...cellCentre(surface, outLeft, FIRST_ROW), {
		colour: isLit ? "deep" : "white",
	});
	write(surface, "next word", ...cellCentre(surface, outLeft, FIRST_ROW - 1), {
		alpha: 0.6,
	});
};

const drawBars = (scene: Scene) => {
	const { surface, writer, shownWords, first, phase, active, baseRow, bars } =
		scene;
	const { stages } = writer.thought;
	const tallest = baseRow - LOOK_ROW - shownWords - 1;
	const stage =
		active < THINKING ? 0 : 1 + scene.shareOf(THINKING) * (stages.length - 2);

	const levelOf = (word: number, number: number) => {
		const reached = word === shownWords - 1 ? stage : 0;
		const before = Math.floor(reached);
		const after = Math.min(before + 1, stages.length - 1);
		const [low, high] = [before, after].map((index) =>
			Math.min(
				Math.abs(stages[index][first + word][number]) / LOUDEST[index],
				1,
			),
		);

		return mixed(low, high, reached - before);
	};

	for (let word = 0; word < shownWords; word++) {
		const left = scene.wordColumn(word);
		const grown = eased(phase * WORDS_READ_PER_PHASE * shownWords - word);
		const isWorking = word === shownWords - 1 && active > 0;
		const colour = isWorking ? "accent" : "ink";
		write(
			surface,
			"=".repeat(bars * 2 + 2),
			...cellCentre(surface, left, baseRow),
			{ colour: "ink", alpha: 0.45 },
		);

		for (let bar = 0; bar < bars; bar++) {
			const x = left + bar * 2;
			const height = Math.max(
				Math.round(levelOf(word, bar) * tallest * grown),
				1,
			);
			for (let step = 0; step < height; step++) {
				surface.put(x, baseRow - 1 - step, "#", colour, 0.95);
				surface.put(x + 1, baseRow - 1 - step, "/", colour, 0.45);
			}
			surface.put(x, baseRow - 1 - height, "_", colour, 1);
			surface.put(x + 1, baseRow - 1 - height, "_", colour, 0.7);
		}
	}
};

const looksOf = ({ writer, shownWords, first }: Scene): Look[] =>
	Array.from({ length: shownWords }, (_, index) => ({
		index,
		share:
			writer.thought.attention
				.flat()
				.reduce(
					(sum, head) => sum + head[writer.tokens.length - 1][first + index],
					0,
				) /
			(LAYERS * HEADS),
	}));

const drawLooks = (scene: Scene, looks: Look[]) => {
	const { surface, shownWords } = scene;
	const newestColumn = scene.wordColumn(shownWords - 1) + 2;

	for (const { index, share } of looks.slice(0, -1)) {
		const row = LOOK_ROW + shownWords - 2 - index;
		const target = scene.wordColumn(index) + 2;
		const reached = eased(
			scene.shareOf(LOOKING) * 2.2 - (shownWords - 2 - index) * 0.16,
		);
		const tip = Math.round(mixed(newestColumn, target, reached));
		const isStrong = share > STRONG_LOOK;
		const alpha = isStrong ? 1 : 0.55;

		for (let above = FIRST_ROW + 1; above <= row; above++) {
			surface.put(newestColumn, above, "|", "accent", 0.9);
		}
		write(
			surface,
			(isStrong ? "=" : "-").repeat(Math.max(newestColumn - tip - 1, 0)),
			...cellCentre(surface, tip + 1, row),
			{ colour: "accent", alpha },
		);
		surface.put(tip, row, "<", "accent", alpha);
		if (reached <= 0.95) continue;

		for (let above = FIRST_ROW + 1; above < row; above++) {
			surface.put(target, above, "^", "accent", alpha);
		}
		write(
			surface,
			` ${Math.round(share * 100)}% `,
			...cellCentre(surface, target + 2, row),
			{ colour: isStrong ? "accent" : "white" },
		);
	}
};

const drawThought = (scene: Scene) => {
	const { surface, shownWords, bars, outLeft, baseRow } = scene;
	const from = scene.wordColumn(shownWords - 1) + bars * 2 + 2;
	const length = Math.round(
		(outLeft - from - 2) * Math.min(scene.shareOf(GUESSING) * 3, 1),
	);

	write(
		surface,
		`${"-".repeat(Math.max(length, 0))}>`,
		...cellCentre(surface, from, baseRow - 2),
		{ colour: "accent" },
	);
};

const listedOf = (odds: Odds, picked: number) =>
	[
		...odds.filter(({ token }) => token === picked),
		...odds.filter(({ token }) => token !== picked).slice(0, OTHER_GUESSES),
	].sort((one, other) => other.share - one.share);

const guessListOf = ({
	isNarrow,
	baseRow,
	outLeft,
	outColumns,
	surface,
}: Scene) => ({
	left: isNarrow ? 0 : outLeft,
	top: isNarrow ? baseRow + 3 : FIRST_ROW + 6,
	columns: isNarrow ? surface.columns : outColumns - 2,
	rowsEach: isNarrow ? 1 : 3,
});

const drawGuesses = (scene: Scene, listed: Odds) => {
	const { surface, writer, isNarrow, active } = scene;
	const { cell } = surface;
	const list = guessListOf(scene);
	const roomRows = Math.floor(scene.bottom / cell.height) - list.top;
	let guessed = active < GUESSING ? 0 : 1;
	if (active === GUESSING) guessed = scene.shareOf(GUESSING);

	write(
		surface,
		"its guesses",
		...cellCentre(surface, list.left, list.top - 1),
		{ alpha: guessed > 0 ? 0.8 : 0.35 },
	);
	listed
		.slice(0, Math.floor(roomRows / list.rowsEach))
		.forEach(({ share, token }, index) => {
			const row = list.top + index * list.rowsEach;
			const isPicked = token === writer.picked && guessed > 0.85;
			if (guessed === 0) {
				write(surface, "- - -", ...cellCentre(surface, list.left, row), {
					alpha: 0.25,
				});
				return;
			}

			if (isPicked) {
				fillBox(
					surface,
					list.left * cell.width,
					row * cell.height,
					list.columns * cell.width,
					cell.height,
					"accent",
				);
			}
			const colour = isPicked ? "deep" : "white";
			const percent = `${Math.round(share * 100)}%`.padStart(4);
			write(
				surface,
				wordOf(token),
				...cellCentre(surface, list.left + 1, row),
				{
					colour,
				},
			);
			write(
				surface,
				percent,
				...cellCentre(surface, list.left + list.columns - 5, row),
				{ colour },
			);
			if (isNarrow) return;

			const bar = "#".repeat(
				Math.max(Math.round(share * (list.columns - 2) * guessed), 1),
			);
			write(surface, bar, ...cellCentre(surface, list.left + 1, row + 1), {
				colour: isPicked ? "accent" : "ink",
			});
		});
};

const drawReturn = (scene: Scene, listed: Odds) => {
	const { surface, writer, isNarrow, outLeft } = scene;
	const { cell, columns } = surface;
	const list = guessListOf(scene);
	const place = listed.findIndex(({ token }) => token === writer.picked);
	const pickedRow = list.top + Math.max(place, 0) * list.rowsEach;
	const risen = Math.min(scene.shareOf(REPEATING) * 1.5, 1);

	if (!isNarrow) {
		const x = (columns - 1) * cell.width;
		const start = { x, y: (pickedRow + 0.5) * cell.height };
		const end = { x, y: (FIRST_ROW + 0.5) * cell.height };
		elbow(surface, end, start, "accent");
		write(surface, "^", x, mixed(start.y, end.y, risen), {
			align: "center",
			colour: "accent",
		});
	}
	const column = isNarrow ? 0 : outLeft + slotOf(scene).length + 1;
	const row = isNarrow ? FIRST_ROW + 1 : FIRST_ROW;
	write(surface, "<-- goes in", ...cellCentre(surface, column, row), {
		colour: "accent",
		alpha: risen,
	});
};

const narrationOf = (scene: Scene, looks: Look[], odds: Odds) => {
	const { writer, first, active } = scene;
	const newest = wordOf(writer.tokens[writer.tokens.length - 1]);
	const picked = wordOf(writer.picked);
	const [favourite] = looks
		.slice(0, -1)
		.sort((one, other) => other.share - one.share);
	const favouriteWord = wordOf(writer.tokens[first + favourite.index]);
	const pickedShare = Math.round(
		(odds.find(({ token }) => token === writer.picked)?.share ?? 0) * 100,
	);

	return [
		"Each word becomes a list of numbers. The bars show a few of them.",
		`"${newest}" looks back at the other words. "${favouriteWord}" matters most (${Math.round(favourite.share * 100)}%).`,
		`It mixes in what it saw, and the numbers of "${newest}" change.`,
		`Those numbers become a guess: "${picked}", with ${pickedShare}% certainty.`,
		`"${picked}" goes in at the end, and it all starts again.`,
	][active];
};

export const demo = (): Demo => {
	const writer = startWriter();
	let started: number | null = null;

	return {
		secondsToFinish: () => SECONDS_PER_WORD * FINISHED_SHARE,
		draw: (surface, { time, value }) => {
			const temperature = Math.max(Number(value), COLDEST);
			started ??= time;
			if (time - started > SECONDS_PER_WORD) {
				started = time;
				writer.accept();
				writer.choose(temperature);
			}
			const scene = sceneOf(
				surface,
				writer,
				(time - started) / SECONDS_PER_WORD,
			);

			drawSteps(scene);
			drawWords(scene);
			drawSlot(scene);
			drawBars(scene);

			const looks = looksOf(scene);
			if (scene.active === LOOKING) drawLooks(scene, looks);
			if (scene.active === GUESSING && !scene.isNarrow) drawThought(scene);

			const odds = oddsOf(writer.thought.scores, temperature);
			const listed = listedOf(odds, writer.picked);
			drawGuesses(scene, listed);
			if (scene.active === REPEATING) drawReturn(scene, listed);

			writeStatus(surface, narrationOf(scene, looks, odds));
		},
	};
};
