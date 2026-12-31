const CATCH_UP_PER_SECOND = 7;
const FULL_CHARGE_SECONDS = 3.2;
const START = { x: 0.62, y: 0.4 };

export const createPointer = () => {
	const at = { x: innerWidth * START.x, y: innerHeight * START.y };
	const seen = { ...at };
	let pressedAt: number | null = null;

	const moveTo = ({ clientX, clientY }: PointerEvent) => {
		seen.x = clientX;
		seen.y = clientY;
	};

	return {
		at,
		moveTo,
		isHeld: () => pressedAt !== null,
		spotOnPage: () => ({ x: seen.x, y: seen.y + scrollY }),
		charge: (clock: number) =>
			pressedAt === null
				? 0
				: Math.min((clock - pressedAt) / FULL_CHARGE_SECONDS, 1),
		press: (event: PointerEvent, clock: number) => {
			moveTo(event);
			Object.assign(at, seen);
			pressedAt = clock;
		},
		release: () => {
			pressedAt = null;
		},
		follow: (elapsed: number) => {
			const share = 1 - Math.exp(-elapsed * CATCH_UP_PER_SECOND);
			at.x += (seen.x - at.x) * share;
			at.y += (seen.y - at.y) * share;
		},
	};
};
