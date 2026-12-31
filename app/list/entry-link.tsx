import { clsx } from "clsx";
import type { ReactNode } from "react";
import { useTicks } from "./ticks.ts";

const MIDDLE_BUTTON = 1;

type Props = { url: string; children: ReactNode; className: string };

export function EntryLink({ url, children, className }: Props) {
	const { tick } = useTicks();

	return (
		<a
			href={url}
			target="_blank"
			rel="noopener"
			onClick={() => tick(url)}
			onAuxClick={({ button }) => {
				if (button === MIDDLE_BUTTON) tick(url);
			}}
			className={clsx("after:absolute after:inset-0", className)}
		>
			{children}
			<span className="sr-only">(opens in a new tab)</span>
		</a>
	);
}
