import type { Entry } from "@/list.server.ts";
import { Credit } from "./credit.tsx";
import { EntryLink } from "./entry-link.tsx";

export function StartCard({ entry }: { entry: Entry }) {
	return (
		<article data-box="paper" className="group relative p-3 text-(--ground)">
			<div data-quiet className="flex flex-col gap-3 p-2">
				<p className="text-label">
					Start with this {entry.kind === "exercises" ? "set" : entry.kind}
				</p>
				<h3 className="text-2xl leading-[1.05] font-semibold tracking-[-0.02em] text-balance">
					<EntryLink
						url={entry.url}
						className="decoration-2 underline-offset-4 group-hover:underline"
					>
						{entry.title}
					</EntryLink>
				</h3>
				<p className="text-base leading-snug text-pretty">{entry.note}</p>
				<Credit entry={entry} />
			</div>
		</article>
	);
}
