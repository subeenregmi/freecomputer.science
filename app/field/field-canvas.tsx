import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";
import type { Field } from "./field.ts";

const useBrowserLayoutEffect =
	typeof window === "undefined" ? useEffect : useLayoutEffect;

type Props = {
	slug: string;
	field: RefObject<Field | null>;
};

export default function FieldCanvas({ slug, field }: Props) {
	const canvas = useRef<HTMLCanvasElement>(null);
	const shownSlug = useRef(slug);

	useEffect(() => {
		let isGone = false;

		import("./field.ts").then(({ startField }) => {
			if (isGone) return;
			field.current = startField(canvas.current as HTMLCanvasElement);
		});

		return () => {
			isGone = true;
			field.current?.stop();
			field.current = null;
		};
	}, [field]);

	useBrowserLayoutEffect(() => {
		if (shownSlug.current === slug) return;

		shownSlug.current = slug;
		field.current?.showPage();
	}, [slug, field]);

	return (
		<div
			aria-hidden="true"
			className="absolute inset-0 -z-10 overflow-clip bg-(--ground) transition-colors duration-700"
		>
			<canvas
				ref={canvas}
				data-field-canvas
				className="absolute top-0 left-0 max-w-none"
			/>
		</div>
	);
}
