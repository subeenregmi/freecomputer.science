import type { ListedEntry } from "@/list.server.ts";
import { EntryRow } from "./entry-row.tsx";
import { groupedByKind, KIND_TEXT } from "./kinds.ts";
import { useTicks } from "./ticks.ts";

const BAR_LETTERS = 24;

type Props = { entries: ListedEntry[]; hasTopic: boolean };

function Progress({ entries }: { entries: ListedEntry[] }) {
	const { ticked } = useTicks();
	const done = entries.filter(({ url }) => ticked.includes(url)).length;
	const filled = Math.round((done / entries.length) * BAR_LETTERS);

	return (
		<p data-scripted className="text-label mb-10">
			<span aria-hidden="true">
				[{"#".repeat(filled)}
				{"-".repeat(BAR_LETTERS - filled)}]{" "}
			</span>
			{done} of {entries.length} ticked. Opening a link ticks it, and you can
			tick a box yourself.
		</p>
	);
}

export function EntryList({ entries, hasTopic }: Props) {
	return (
		<div data-quiet>
			<Progress entries={entries} />
			{groupedByKind(entries).map(([kind, listed]) => (
				<section
					key={kind}
					id={kind}
					className="grid scroll-mt-8 gap-x-6 gap-y-4 pb-16 md:grid-cols-12"
				>
					<div className="md:sticky md:top-[calc(var(--nav-height)+2rem)] md:col-span-3 md:self-start">
						<h2 className="text-3xl font-semibold tracking-[-0.02em] first-letter:uppercase md:text-4xl">
							{KIND_TEXT[kind].plural}
						</h2>
						<p className="mt-2 max-w-[28ch] leading-snug">
							{KIND_TEXT[kind].about}
						</p>
					</div>
					<ul className="md:col-span-9">
						{listed.map((entry) => (
							<EntryRow key={entry.url} entry={entry} hasTopic={hasTopic} />
						))}
					</ul>
				</section>
			))}
		</div>
	);
}
