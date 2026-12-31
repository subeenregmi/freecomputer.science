import { loadGlyphFont } from "@/field/atlas.ts";
import { loadDemo } from "@/topics/demos.ts";
import type { Program } from "@/topics/program.ts";
import { channelsOf, type Palette } from "./colour.ts";
import { followPointer } from "./pointer.ts";
import { createSurface, type Demo } from "./surface.ts";

const MAX_PIXEL_RATIO = 2;
const STILL_SECONDS = 12;
const STILL_STEP_SECONDS = 0.1;
const LONGEST_FRAME_SECONDS = 0.1;
const SETTLED_MS = 1500;
const KEY_MARK_PIXELS = 16;
const ACCENT = "#ffd84a";
const DEEP_SHARE = 0.58;
const KEY_HELP = "Move with the arrow keys and press with Enter.";

const paletteOf = ({ ground, ink }: Program): Palette => {
	const deep = channelsOf(ground)
		.map((level) =>
			Math.round(level * DEEP_SHARE)
				.toString(16)
				.padStart(2, "0"),
		)
		.join("");

	return { deep: `#${deep}`, ink, white: "#ffffff", accent: ACCENT };
};

type Options = {
	slug: string;
	program: Program;
	readValue: () => string;
	announce: (status: string) => void;
};

export const playDemo = (
	element: HTMLCanvasElement,
	{ slug, program, readValue, announce }: Options,
) => {
	const ctx = element.getContext("2d") as CanvasRenderingContext2D;
	const surface = createSurface(paletteOf(program));
	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
	const listeners = new AbortController();
	const { signal } = listeners;

	let demo: Demo | null = null;
	let isVisible = false;
	let request = 0;
	let time = 0;
	let last = 0;
	let announcement: ReturnType<typeof setTimeout> | undefined;

	const announceWhenSettled = () => {
		clearTimeout(announcement);
		announcement = setTimeout(() => announce(surface.status), SETTLED_MS);
	};

	const draw = (elapsed: number) => {
		if (!demo) return;

		const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
		const { clientWidth: width, clientHeight: height } = element;
		const wide = Math.round(width * ratio);
		const high = Math.round(height * ratio);
		if (element.width !== wide || element.height !== high) {
			element.width = wide;
			element.height = high;
		}

		const moment = {
			time,
			elapsed,
			value: readValue(),
			pointer: readPointer(),
		};
		surface.begin(width, height, ratio);
		demo.draw(surface, moment);
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, wide, high);
		surface.present(ctx, ratio);
		ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
		demo.paintSmooth?.(ctx, surface.palette, moment);

		if (moment.pointer?.isMovedByKeys) {
			const { x, y } = moment.pointer;
			ctx.strokeStyle = ACCENT;
			ctx.lineWidth = 2;
			ctx.strokeRect(
				x - KEY_MARK_PIXELS / 2,
				y - KEY_MARK_PIXELS / 2,
				KEY_MARK_PIXELS,
				KEY_MARK_PIXELS,
			);
		}
	};

	const drawFinished = () => {
		if (!demo) return;

		draw(0);
		const seconds = demo.secondsToFinish?.() ?? STILL_SECONDS;
		const steps = Math.ceil(seconds / STILL_STEP_SECONDS);
		for (let step = 1; step < steps; step++) {
			time += STILL_STEP_SECONDS;
			surface.begin(element.clientWidth, element.clientHeight, 1);
			demo.draw(surface, {
				time,
				elapsed: STILL_STEP_SECONDS,
				value: readValue(),
				pointer: readPointer(),
			});
		}
		time += STILL_STEP_SECONDS;
		draw(STILL_STEP_SECONDS);
	};

	const animate = (now: number) => {
		request = requestAnimationFrame(animate);
		const elapsed = Math.min((now - last) / 1000, LONGEST_FRAME_SECONDS);
		last = now;
		time += elapsed;
		draw(elapsed);
	};

	const restartLoop = () => {
		cancelAnimationFrame(request);
		if (!demo || !isVisible) return;

		if (reducedMotion.matches) {
			if (time === 0) drawFinished();
			return;
		}
		last = performance.now();
		request = requestAnimationFrame(animate);
	};

	const readPointer = followPointer(
		element,
		{
			press: (point, isStart) => demo?.press?.(point, isStart),
			drag: () => {
				if (reducedMotion.matches) draw(0);
			},
			release: () => {
				demo?.release?.();
				if (reducedMotion.matches) drawFinished();
				announceWhenSettled();
			},
		},
		signal,
	);

	const load = async () => {
		const [makeDemo] = await Promise.all([loadDemo(slug), loadGlyphFont()]);
		if (signal.aborted) return;

		demo = makeDemo();
		if (demo.press) {
			element.tabIndex = 0;
			element.role = "application";
			element.setAttribute("aria-description", KEY_HELP);
		}
		restartLoop();
	};
	const loader = new IntersectionObserver(
		([{ isIntersecting }]) => {
			if (!isIntersecting) return;

			loader.disconnect();
			load();
		},
		{ rootMargin: "100% 0px" },
	);
	loader.observe(element);
	const viewer = new IntersectionObserver(([{ isIntersecting }]) => {
		isVisible = isIntersecting;
		restartLoop();
	});
	viewer.observe(element);
	reducedMotion.addEventListener("change", restartLoop, { signal });
	const sizes = new ResizeObserver(() => {
		if (reducedMotion.matches) draw(0);
	});
	sizes.observe(element);

	return {
		redraw: () => {
			if (reducedMotion.matches) drawFinished();
			announceWhenSettled();
		},
		stop: () => {
			cancelAnimationFrame(request);
			clearTimeout(announcement);
			listeners.abort();
			loader.disconnect();
			viewer.disconnect();
			sizes.disconnect();
		},
	};
};
