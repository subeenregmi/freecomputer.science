import type { Companion } from "@/list.server.ts";
import { Arrow } from "./arrow.tsx";
import { EntryLink } from "./entry-link.tsx";

export function CompanionLinks({ companions }: { companions: Companion[] }) {
	return (
		<ul data-quiet className="flex flex-col gap-4 self-end md:col-span-4">
			{companions.map(({ label, entry }) => (
				<li
					key={entry.url}
					className="group relative border-t border-white/50 pt-3"
				>
					<p className="text-label mb-1">{label}</p>
					<EntryLink
						url={entry.url}
						className="link-thickens text-xl leading-tight font-semibold"
					>
						{entry.title} <Arrow isOutward />
					</EntryLink>
				</li>
			))}
		</ul>
	);
}
