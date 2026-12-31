import type { ReactNode } from "react";
import { Arrow } from "./arrow.tsx";

type Props = { href: string; children: ReactNode; className?: string };

export function OutLink({ href, children, className }: Props) {
	return (
		<a
			href={href}
			target="_blank"
			rel="noopener"
			data-quiet
			className={className}
		>
			{children} <Arrow isOutward />
			<span className="sr-only">(opens in a new tab)</span>
		</a>
	);
}
