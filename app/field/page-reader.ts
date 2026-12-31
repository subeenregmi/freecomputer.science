import { programIndex } from "@/topics/programs.ts";
import { ARM } from "./atlas.ts";
import type { Area } from "./sheet.ts";
import type { Strip } from "./strip.ts";

export const MAX_REGIONS = 8;
export const TONE = { lead: 1, paper: 2, screen: 3, page: 4 };
export const TONE_STEP = 36;

const FRAMED = ["screen", "page"];
const NEVER_BRIGHT = -1000;
const REVEAL_SCREENS = 0.85;
const LETTER_LEVEL = 117;

type Letters = {
	text: string;
	font: string;
	spacing: string;
	left: number;
	baseline: number;
};

type LetterStyle = Pick<Letters, "font" | "spacing"> & {
	ascent: number;
	descent: number;
};

export type Region = {
	top: number;
	origin: number;
	pageTop: number;
	isFirst: boolean;
	brightUntil: number;
	program: number;
};

export type Placed = Area & { element: HTMLElement };

const createSurface = () =>
	document
		.createElement("canvas")
		.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;

const toneOf = (name = "") => TONE[name as keyof typeof TONE] ?? 0;

export const createPageReader = ({ grid, lift }: Strip) => {
	const stage = createSurface();
	const boxes = createSurface();
	const styles = new WeakMap<Element, LetterStyle>();

	let measuredWidth = 0;
	let lastLift = 0;
	let letters: Letters[] = [];
	let oldLetters: Letters[] = [];
	let regions: Region[] = [];
	let placed: Placed[] = [];

	const boxOf = (element: Element) => {
		const { left, top, width, height } = element.getBoundingClientRect();
		return new DOMRect(left, top + lift(), width, height);
	};

	const areaOf = (element: Element): Area => {
		const box = boxOf(element);
		const left = Math.round(box.left / grid.cellWidth);
		const top = Math.round(box.top / grid.cellHeight);

		return {
			left,
			top,
			width: Math.round(box.right / grid.cellWidth) - left,
			height: Math.round(box.bottom / grid.cellHeight) - top,
		};
	};

	const isOnStrip = (element: Element) => {
		const { top, bottom } = boxOf(element);
		return bottom > 0 && top < grid.rows * grid.cellHeight;
	};

	const letterStyle = (line: Element) => {
		const known = styles.get(line);
		if (known && measuredWidth === innerWidth) return known;

		const { fontWeight, fontSize, fontFamily, letterSpacing } =
			getComputedStyle(line);
		const ruler = createSurface();
		const font = `${fontWeight} ${fontSize} ${fontFamily}`;
		ruler.font = font;
		const { fontBoundingBoxAscent, fontBoundingBoxDescent } =
			ruler.measureText("x");

		const style = {
			font,
			spacing: letterSpacing,
			ascent: fontBoundingBoxAscent,
			descent: fontBoundingBoxDescent,
		};
		styles.set(line, style);

		return style;
	};

	const lettersOf = (line: Element): Letters => {
		const { font, spacing, ascent, descent } = letterStyle(line);
		const { left, top, height } = boxOf(line);

		return {
			text: line.textContent ?? "",
			font,
			spacing,
			left,
			baseline: top + (height - ascent - descent) / 2 + ascent,
		};
	};

	const regionsOf = (sections: Element[]): Region[] => {
		let origin = 0;
		let before = -1;

		return sections.map((section, index) => {
			const { top } = boxOf(section);
			const opener = section.querySelector("[data-opener]");
			const program = programIndex(section.getAttribute("data-region") ?? "");
			if (program !== before) origin = Math.round(top / grid.cellHeight);
			before = program;

			return {
				top: top / grid.cellHeight,
				origin,
				pageTop: top + grid.topRow * grid.cellHeight,
				isFirst: index === 0,
				brightUntil: opener
					? boxOf(opener).bottom / grid.cellHeight
					: NEVER_BRIGHT,
				program,
			};
		});
	};

	const clearSurface = (surface: CanvasRenderingContext2D) => {
		surface.globalCompositeOperation = "source-over";
		surface.fillStyle = "#000";
		surface.fillRect(0, 0, grid.columns, grid.rows);
		surface.globalCompositeOperation = "lighter";
	};

	const drawLetters = (
		surface: CanvasRenderingContext2D,
		lines: Letters[],
		down: number,
	) => {
		surface.save();
		surface.setTransform(1 / grid.cellWidth, 0, 0, 1 / grid.cellHeight, 0, 0);
		surface.fillStyle = "#f00";

		for (const { font, spacing, text, left, baseline } of lines) {
			surface.font = font;
			surface.letterSpacing = spacing;
			surface.fillText(text, left, baseline + down);
		}

		surface.restore();
	};

	const drawQuiet = (element: Element) => {
		stage.fillStyle = "#0f0";

		for (const line of element.getClientRects()) {
			const left = Math.floor(line.left / grid.cellWidth) - 1;
			const right = Math.ceil(line.right / grid.cellWidth) + 1;
			const top = Math.floor((line.top + lift()) / grid.cellHeight);
			const bottom = Math.ceil((line.bottom + lift()) / grid.cellHeight);

			stage.fillRect(left, top, right - left, bottom - top);
		}
	};

	const drawTone = (element: Element, tone: number) => {
		const { left, top, width, height } = areaOf(element);

		boxes.fillStyle = `rgb(0 0 ${tone * TONE_STEP})`;
		boxes.fillRect(left, top, width, height);
	};

	const drawFrame = (element: Element) => {
		const { left, top, width, height } = areaOf(element);
		const right = left + width - 1;
		const bottom = top + height - 1;
		const { up, right: across, down, left: back } = ARM;
		const sides = [
			[back + across, left + 1, top, width - 2, 1],
			[back + across, left + 1, bottom, width - 2, 1],
			[up + down, left, top + 1, 1, height - 2],
			[up + down, right, top + 1, 1, height - 2],
			[across + down, left, top, 1, 1],
			[back + down, right, top, 1, 1],
			[across + up, left, bottom, 1, 1],
			[back + up, right, bottom, 1, 1],
		];

		for (const [arms, x, y, wide, tall] of sides) {
			boxes.fillStyle = `rgb(0 ${arms} 0)`;
			boxes.fillRect(x, y, wide, tall);
		}
	};

	return {
		stage: stage.canvas,
		boxes: boxes.canvas,
		regions: () => regions,
		placed: () => placed,
		resize: () => {
			for (const { canvas } of [stage, boxes]) {
				canvas.width = grid.columns;
				canvas.height = grid.rows;
			}
		},
		read: () => {
			const sections = [...document.querySelectorAll("[data-region]")];
			const visible = sections.filter(isOnStrip).slice(0, MAX_REGIONS);
			const within = (selector: string) =>
				visible.flatMap((section) =>
					[...section.querySelectorAll<HTMLElement>(selector)].filter(
						isOnStrip,
					),
				);
			const boxed = within("[data-box]");
			const drawings = within("[data-scene]");

			regions = regionsOf(sections).filter((_, index) =>
				visible.includes(sections[index]),
			);
			letters = within("[data-letters]").map(lettersOf);
			measuredWidth = innerWidth;

			clearSurface(stage);
			drawLetters(stage, letters, 0);
			within("[data-quiet]").forEach(drawQuiet);

			clearSurface(boxes);
			boxes.globalCompositeOperation = "source-over";
			for (const element of boxed)
				drawTone(element, toneOf(element.dataset.box));
			for (const element of drawings) {
				drawTone(element, toneOf(element.dataset.tone ?? "screen"));
			}
			boxes.globalCompositeOperation = "lighter";
			boxed
				.filter(({ dataset }) => FRAMED.includes(dataset.box ?? ""))
				.forEach(drawFrame);
			drawLetters(boxes, oldLetters, lift());

			placed = drawings.map((element) => ({ ...areaOf(element), element }));
		},
		keepLift: () => {
			lastLift = lift();
		},
		keepLetters: () => {
			oldLetters = letters.map((line) => ({
				...line,
				baseline: line.baseline - lastLift,
			}));
		},
		revealShare: ({ pageTop }: Region) => {
			const seen = innerHeight + scrollY - pageTop;
			return Math.min(Math.max(seen / (innerHeight * REVEAL_SCREENS), 0), 1);
		},
		programAtCentre: () => {
			const middle = scrollY + innerHeight / 2;
			return regions.findLast(({ pageTop }) => pageTop <= middle)?.program ?? 0;
		},
		letterTest: () => {
			const { data } = stage.getImageData(0, 0, grid.columns, grid.rows);

			return (column: number, row: number) =>
				data[(row * grid.columns + column) * 4] > LETTER_LEVEL;
		},
	};
};
