import { useEffect, useRef, useState } from "react";
import type { Program } from "@/topics/program.ts";
import { playDemo } from "./player.ts";

type Props = { slug: string; program: Program; value: string };

export default function DemoCanvas({ slug, program, value }: Props) {
	const canvas = useRef<HTMLCanvasElement>(null);
	const latest = useRef(value);
	const redraw = useRef<() => void>(null);
	const [status, setStatus] = useState("");

	useEffect(() => {
		latest.current = value;
		redraw.current?.();
	}, [value]);

	useEffect(() => {
		const element = canvas.current as HTMLCanvasElement;
		const player = playDemo(element, {
			slug,
			program,
			readValue: () => latest.current,
			announce: setStatus,
		});
		redraw.current = player.redraw;

		return player.stop;
	}, [slug, program]);

	return (
		<>
			<canvas
				ref={canvas}
				role="img"
				aria-label={program.name}
				className="absolute inset-0 size-full cursor-pointer touch-pan-y select-none"
			/>
			<p role="status" className="sr-only">
				{status}
			</p>
		</>
	);
}
