import type { Point } from "./maths.ts";

const DRAG_PIXELS = 9;
const KEY_STEP_PIXELS = 16;
const KEY_MOVES: Record<string, [number, number]> = {
	ArrowLeft: [-KEY_STEP_PIXELS, 0],
	ArrowRight: [KEY_STEP_PIXELS, 0],
	ArrowUp: [0, -KEY_STEP_PIXELS],
	ArrowDown: [0, KEY_STEP_PIXELS],
};
const PRESS_KEYS = ["Enter", " "];

export type Pointer = Point & { isMovedByKeys?: boolean };

type Handlers = {
	press: (point: Point, isStart: boolean) => void;
	drag: () => void;
	release: () => void;
};

export const followPointer = (
	element: HTMLElement,
	{ press, drag, release }: Handlers,
	signal: AbortSignal,
) => {
	let pointer: Pointer | null = null;
	let waitingTouch: Point | null = null;
	let isPressed = false;

	const pointAt = (event: PointerEvent) => {
		const { left, top } = element.getBoundingClientRect();
		return { x: event.clientX - left, y: event.clientY - top };
	};

	const startPress = (point: Point) => {
		waitingTouch = null;
		isPressed = true;
		press(point, true);
	};

	const letGo = () => {
		if (isPressed) release();
		isPressed = false;
		waitingTouch = null;
	};

	element.addEventListener(
		"pointerdown",
		(event) => {
			if (event.button !== 0) return;

			element.setPointerCapture(event.pointerId);
			pointer = pointAt(event);
			if (event.pointerType === "touch") waitingTouch = pointer;
			else startPress(pointer);
		},
		{ signal },
	);
	element.addEventListener(
		"pointermove",
		(event) => {
			pointer = pointAt(event);
			const isDragged =
				waitingTouch && Math.abs(pointer.x - waitingTouch.x) > DRAG_PIXELS;
			if (waitingTouch && isDragged) startPress(waitingTouch);
			if (!isPressed) return;

			press(pointer, false);
			drag();
		},
		{ signal },
	);
	element.addEventListener(
		"pointerup",
		() => {
			if (waitingTouch) startPress(waitingTouch);
			letGo();
		},
		{ signal },
	);
	element.addEventListener("pointercancel", letGo, { signal });
	element.addEventListener(
		"keydown",
		(event) => {
			const move = KEY_MOVES[event.key];
			const isPressKey = PRESS_KEYS.includes(event.key);
			if (!move && !isPressKey) return;

			event.preventDefault();
			const { clientWidth, clientHeight } = element;
			const { x, y } = pointer ?? { x: clientWidth / 2, y: clientHeight / 2 };
			const [across, down] = move ?? [0, 0];
			pointer = {
				x: Math.min(Math.max(x + across, 0), clientWidth - 1),
				y: Math.min(Math.max(y + down, 0), clientHeight - 1),
				isMovedByKeys: true,
			};

			if (isPressKey && !isPressed) startPress(pointer);
			else if (isPressed) press(pointer, false);
			drag();
		},
		{ signal },
	);
	element.addEventListener(
		"keyup",
		({ key }) => {
			if (PRESS_KEYS.includes(key)) letGo();
		},
		{ signal },
	);
	element.addEventListener(
		"blur",
		() => {
			letGo();
			pointer = null;
		},
		{ signal },
	);
	element.addEventListener(
		"pointerleave",
		() => {
			pointer = null;
		},
		{ signal },
	);

	return () => pointer;
};
