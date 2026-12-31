import type { ReactNode } from "react";
import { Link } from "react-router";

type Props = { to: string; children: ReactNode };

export function RowLink({ to, children }: Props) {
	return (
		<Link
			to={to}
			prefetch="intent"
			className="relative z-10 underline decoration-current/40 underline-offset-3 hover:decoration-current max-md:py-1.5"
		>
			{children}
		</Link>
	);
}
