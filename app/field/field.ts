import { programIndex, programs } from "@/topics/programs.ts";
import { loadGlyphFont } from "./atlas.ts";
import { createDebris } from "./debris.ts";
import { createFluid } from "./fluid.ts";
import { createPageReader, MAX_REGIONS } from "./page-reader.ts";
import { createPainter } from "./painter.ts";
import { createPointer } from "./pointer.ts";
import { createScenePlayer, STILL_SECONDS } from "./scene-player.ts";
import { createStrip } from "./strip.ts";

const MAX_PIXEL_RATIO = 2;
const CALM_FRAME_SECONDS = 1 / 30 - 0.004;
const ACTIVE_SECONDS = 0.6;
const LONGEST_FRAME = 0.1;
const SLOW_FRAME_SECONDS = 0.026;
const SLOW_FRAMES_ALLOWED = 45;
const SEEN_SECONDS = 1.5;
const INTRO_SECONDS = 1.6;
const WIPE_SECONDS = 0.9;
const FALL_SECONDS = 2.4;
const JUMBLE_SECONDS = 9;
const FLOW_SPEED = { water: 1.7, honey: 0.25 };
const PUSH_FORCE = 9;
const HOME_PROGRAM = 0;
const NOT_FORCED = -1;
const INTERACTIVE = "a, button, input, label, canvas, [data-quiet]";

export type Field = {
	showPage: () => void;
	force: (slug: string | null) => void;
	drop: () => Promise<void>;
	jumble: () => void;
	stop: () => void;
};

const secondsNow = () => performance.now() / 1000;

export function startField(canvas: HTMLCanvasElement): Field | null {
	const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
	if (!gl) return null;

	const strip = createStrip(canvas);
	const { grid } = strip;
	const page = createPageReader(strip);
	const painter = createPainter(gl, strip);
	const debris = createDebris(grid);
	const fluid = createFluid();
	const pointer = createPointer();
	const still = matchMedia("(prefers-reduced-motion: reduce)");
	const listeners = new AbortController();

	const regionValues = new Float32Array(MAX_REGIONS * 4);
	const regionOrigins = new Float32Array(MAX_REGIONS);
	const dials = new Float32Array(programs.length);
	let clock = secondsNow();
	let request = 0;
	let isStopped = false;
	let isPageStale = true;
	let hadScenes = false;
	let activeUntil = 0;
	let sceneClock = 0;
	let flowTime = STILL_SECONDS;
	let mostPixelRatio = MAX_PIXEL_RATIO;
	let slowFrames = 0;
	let lastTick = 0;
	let intro = 0;
	let wipe = 1;
	let origin = [innerWidth / 2, innerHeight / 2];
	let previous = 0;
	let forced = NOT_FORCED;
	let fallStart: number | null = null;
	let jumbleStart: number | null = null;

	const wake = () => {
		activeUntil = secondsNow() + ACTIVE_SECONDS;
	};

	const readPageAgain = () => {
		isPageStale = true;
		wake();
	};

	const player = createScenePlayer(grid, () => {
		sceneClock = 0;
		wake();
	});

	const moveStrip = () => {
		strip.moveToScreen();
		debris.moveToStrip();
		isPageStale = true;
	};

	const resize = () => {
		const isNewSize = strip.resize(Math.min(devicePixelRatio, mostPixelRatio));
		if (isNewSize) {
			page.resize();
			player.resize();
			painter.resize();
			debris.clear();
		}
		moveStrip();
	};

	const lowerQualityWhenSlow = (sinceTick: number) => {
		slowFrames = sinceTick > SLOW_FRAME_SECONDS ? slowFrames + 1 : 0;
		if (slowFrames < SLOW_FRAMES_ALLOWED || mostPixelRatio === 1) return;

		mostPixelRatio = 1;
		slowFrames = 0;
		resize();
	};

	const fallenSeconds = () => {
		if (fallStart === null) return 0;

		const seconds = clock - fallStart;
		if (seconds < FALL_SECONDS) return seconds;

		fallStart = null;
		intro = 0;

		return 0;
	};

	const jumbledShare = () => {
		if (jumbleStart === null) return 0;

		const share = Math.min((clock - jumbleStart) / JUMBLE_SECONDS, 1);
		if (share === 1) jumbleStart = null;

		return Math.min(Math.sin(share * Math.PI) * 1.8, 1);
	};

	const isActive = () =>
		isPageStale ||
		clock < activeUntil ||
		intro < 1 ||
		wipe < 1 ||
		debris.isFlying() ||
		pointer.isHeld() ||
		fallStart !== null ||
		jumbleStart !== null;

	const readPage = () => {
		page.read();
		painter.copyPage(page);
		player.loadNearby();
		isPageStale = false;

		for (const dial of document.querySelectorAll<HTMLElement>("[data-dial]")) {
			const { dial: slug = "", value } = dial.dataset;
			dials[programIndex(slug)] = Number(value);
		}
	};

	const stirFluid = (elapsed: number) => {
		const viscosity = dials[HOME_PROGRAM];
		const { water, honey } = FLOW_SPEED;
		flowTime += elapsed * (water + (honey - water) * viscosity);
		if (!fluid.isMoving()) return;

		fluid.step(elapsed, viscosity);
		painter.copyEddies(fluid);
	};

	const paint = () => {
		const { cellWidth, cellHeight } = grid;
		const regions = page.regions();
		const lift = strip.lift();
		const at = [pointer.at.x / cellWidth, (pointer.at.y + lift) / cellHeight];
		const charge = still.matches ? 0 : pointer.charge(clock);

		regions.forEach((region, index) => {
			const progress = region.isFirst ? intro : page.revealShare(region);
			regionValues.set(
				[
					region.top,
					region.brightUntil,
					still.matches ? 1 : progress,
					region.program,
				],
				index * 4,
			);
			regionOrigins[index] = region.origin;
		});
		page.keepLift();

		painter.copyMissing(debris.missing());
		painter.paintCells({
			view: [grid.columns, strip.viewRows()],
			screenTop: lift / cellHeight,
			time: still.matches ? STILL_SECONDS : clock,
			flowTime,
			pointer: at,
			charge: [...at, charge],
			regions: regionValues,
			regionOrigins,
			regionCount: regions.length,
			dials,
			previous,
			forced,
			wipe,
			origin: [origin[0] / cellWidth, origin[1] / cellHeight],
			fall: fallenSeconds(),
			jumble: jumbledShare(),
		});
		painter.paintGlyphs();
		painter.paintPieces(debris.step(clock));
	};

	const frame = (now: number) => {
		request = requestAnimationFrame(frame);

		const tick = now / 1000;
		const isBusy = isActive();
		if (isBusy) lowerQualityWhenSlow(tick - lastTick);
		lastTick = tick;

		const isTooSoon = tick - clock < CALM_FRAME_SECONDS;
		if (!isBusy && (still.matches || isTooSoon)) return;

		const elapsed = Math.min(tick - clock, LONGEST_FRAME);
		clock = tick;
		pointer.follow(elapsed);

		const isMoving = intro < 1 || wipe < 1;
		intro = still.matches ? 1 : Math.min(intro + elapsed / INTRO_SECONDS, 1);
		wipe = still.matches ? 1 : Math.min(wipe + elapsed / WIPE_SECONDS, 1);

		if (strip.isNearEdge()) moveStrip();
		const hasNewPage = isPageStale || isMoving;
		if (hasNewPage) readPage();

		const placed = page.placed();
		const hasScenes = placed.length > 0 || hadScenes;
		const isSceneDue = hasNewPage || clock - sceneClock > CALM_FRAME_SECONDS;
		if (hasScenes && isSceneDue) {
			painter.copyScenes(player.play(placed, clock, still.matches));
			sceneClock = clock;
			hadScenes = placed.length > 0;
		}

		if (pointer.isHeld()) {
			const charge = pointer.charge(clock);
			const isLetter = page.letterTest();
			debris.gather(pointer.spotOnPage(), charge, clock, elapsed, isLetter);
		}

		const hasFluid = page
			.regions()
			.some(({ program }) => program === HOME_PROGRAM);
		if (hasFluid && !still.matches) stirFluid(elapsed);

		paint();
	};

	const movePointer = (event: PointerEvent) => {
		wake();
		if (still.matches) return;

		pointer.moveTo(event);
		fluid.push(
			event.clientX / innerWidth,
			event.clientY / innerHeight,
			(event.movementX / innerWidth) * fluid.columns * PUSH_FORCE,
			(event.movementY / innerHeight) * fluid.rows * PUSH_FORCE,
		);
	};

	const pressPointer = (event: PointerEvent) => {
		wake();
		origin = [event.clientX, event.clientY];

		const isOnField = !(event.target as Element).closest(INTERACTIVE);
		const isSettled = !still.matches && intro === 1 && wipe === 1;
		const canBreakLetters = isOnField && isSettled && event.button === 0;
		if (canBreakLetters) pointer.press(event, clock);
	};

	const releasePointer = () => {
		if (!pointer.isHeld()) return;

		const charge = pointer.charge(clock);
		pointer.release();
		wake();
		debris.release(pointer.spotOnPage(), charge, clock, page.letterTest());
	};

	const cancelPointer = () => {
		if (!pointer.isHeld()) return;

		pointer.release();
		debris.letGo();
	};

	const keepFromSelecting = (event: Event) => {
		if (pointer.isHeld()) event.preventDefault();
	};

	const stop = () => {
		isStopped = true;
		cancelAnimationFrame(request);
		listeners.abort();
		delete document.documentElement.dataset.field;
	};

	const listen = () => {
		const { signal } = listeners;
		const sizes = new ResizeObserver(readPageAgain);
		const changes = new MutationObserver(readPageAgain);

		sizes.observe(document.body);
		changes.observe(document.body, {
			attributeFilter: ["data-value", "data-scene"],
			characterData: true,
			childList: true,
			subtree: true,
		});
		signal.addEventListener("abort", () => {
			sizes.disconnect();
			changes.disconnect();
		});

		addEventListener("resize", resize, { signal });
		addEventListener("scroll", wake, { signal, passive: true });
		addEventListener("pointermove", movePointer, { signal, passive: true });
		addEventListener("pointerdown", pressPointer, { signal, capture: true });
		addEventListener("pointerup", releasePointer, { signal });
		addEventListener("pointercancel", cancelPointer, { signal });
		addEventListener("blur", cancelPointer, { signal });
		addEventListener("selectstart", keepFromSelecting, { signal });
		addEventListener("contextmenu", keepFromSelecting, { signal });
		canvas.addEventListener("webglcontextlost", stop, { signal });
	};

	const start = async () => {
		await Promise.all([painter.ready(), loadGlyphFont(), document.fonts.ready]);
		if (isStopped || gl.isContextLost()) return;

		clock = secondsNow();
		const wasPageSeen = clock > SEEN_SECONDS;
		if (wasPageSeen) intro = 1;

		resize();
		painter.copyEddies(fluid);
		listen();
		document.documentElement.dataset.field = "running";
		request = requestAnimationFrame(frame);
	};

	start();

	return {
		showPage: () => {
			previous = page.programAtCentre();
			page.keepLetters();
			debris.clear();
			moveStrip();
			wake();
			wipe = 0;
			intro = 1;
		},
		force: (slug) => {
			forced = slug === null ? NOT_FORCED : programIndex(slug);
			wake();
		},
		drop: async () => {
			if (still.matches || isStopped) return;

			fallStart = clock;
			await new Promise((done) => setTimeout(done, FALL_SECONDS * 1000));
		},
		jumble: () => {
			if (!still.matches) jumbleStart = clock;
		},
		stop,
	};
}
