import type { KeyboardEvent } from "react";
import { useTicks } from "./ticks.ts";

type Props = { url: string; title: string };

export function TickBox({ url, title }: Props) {
	const { ticked, toggle } = useTicks();
	const isTicked = ticked.includes(url);

	const toggleOnEnter = (event: KeyboardEvent) => {
		if (event.key === "Enter") toggle(url);
	};

	return (
		<span
			data-scripted
			className="relative z-10 -m-2 self-start p-2 text-center whitespace-pre hover:bg-white hover:text-(--ground)"
		>
			<span aria-hidden="true">{isTicked ? "[x]" : "[ ]"}</span>
			<input
				type="checkbox"
				checked={isTicked}
				aria-label={`Done with ${title}`}
				onChange={() => toggle(url)}
				onKeyDown={toggleOnEnter}
				className="absolute inset-0 cursor-pointer appearance-none focus-visible:outline-offset-0"
			/>
		</span>
	);
}
