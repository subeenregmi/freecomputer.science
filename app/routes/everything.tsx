import { EntryList } from "@/list/entry-list.tsx";
import { groupedByKind, KIND_TEXT } from "@/list/kinds.ts";
import { Title } from "@/list/title.tsx";
import { readEntries } from "@/list.server.ts";
import { pageMeta } from "@/site/page-meta.ts";
import { revalidateOnNewPage } from "@/site/revalidate.ts";
import type { Route } from "./+types/everything";

export const loader = () => ({ program: "", entries: readEntries() });

export const shouldRevalidate = revalidateOnNewPage;

export const meta: Route.MetaFunction = () =>
	pageMeta({
		title: "Everything on the list | freecomputer.science",
		description:
			"Every free book, course, paper and tool on the list, grouped by what it is.",
		path: "/everything",
		program: "",
	});

export default function Everything({ loaderData }: Route.ComponentProps) {
	const { entries } = loaderData;

	return (
		<section data-region="" aria-label="Everything on the list">
			<div data-opener className="pad-page flex flex-col gap-10 pt-8 pb-20">
				<Title as="h1" lines={["everything"]} />
				<p className="max-w-[40ch] text-2xl leading-tight font-medium text-pretty md:text-3xl">
					<span data-quiet>
						All {entries.length} entries. Each one is free and opens on its own
						site. Click a name to see who made it.
					</span>
				</p>
				<ul className="flex flex-wrap gap-2">
					{groupedByKind(entries).map(([kind, listed]) => (
						<li key={kind}>
							<a
								href={`#${kind}`}
								className="chip focus-visible:outline-offset-2"
							>
								{listed.length} {KIND_TEXT[kind].plural}
							</a>
						</li>
					))}
				</ul>
			</div>
			<div className="pad-page">
				<EntryList entries={entries} hasTopic />
			</div>
		</section>
	);
}
