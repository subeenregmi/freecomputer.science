import { Link } from "react-router";
import { EntryRow } from "@/list/entry-row.tsx";
import { KIND_TEXT } from "@/list/kinds.ts";
import { OutLink } from "@/list/out-link.tsx";
import type { ListedEntry } from "@/list.server.ts";
import type { FullList } from "@/routes/list.ts";
import { LIST_URL } from "../links.ts";
import type { Command } from "./commands.ts";
import { isNameMatch, resultsFor } from "./find.ts";

const MOST_PEOPLE = 6;

type Props = {
	query: string;
	list: FullList | null;
	hasFailed: boolean;
	onRetry: () => void;
	command: Command | undefined;
	program: string;
};

function Rows({ entries }: { entries: ListedEntry[] }) {
	return (
		<ul>
			{entries.map((entry) => (
				<EntryRow key={entry.url} entry={entry} hasTopic />
			))}
		</ul>
	);
}

export function SearchResults({
	query,
	list,
	hasFailed,
	onRetry,
	command,
	program,
}: Props) {
	const { kind, best, others } = resultsFor(list?.entries ?? [], query);
	const people = (list?.people ?? [])
		.filter(({ name }) => isNameMatch(name, query))
		.slice(0, MOST_PEOPLE);

	const count = best.length + others.length;
	const isGrouped = kind !== null && best.length > 0 && others.length > 0;
	const hasNothing = list !== null && !command && count + people.length === 0;
	let status = "Loading the list";
	if (hasFailed) status = "The list did not load";
	if (list) status = `${count} results`;

	return (
		<section
			data-region={program}
			aria-label="Search results"
			className="pad-page min-h-svh py-16"
		>
			<div data-quiet>
				{command && (
					<p className="mb-12 max-w-[30ch] text-3xl leading-tight font-semibold whitespace-pre-wrap md:text-5xl">
						{command.reply}
					</p>
				)}
				<p role="status" className="sr-only">
					{status}
				</p>
				{hasFailed && (
					<p className="text-3xl font-semibold">
						The list did not load.{" "}
						<button type="button" onClick={onRetry} className="underline">
							Try again
						</button>
						.
					</p>
				)}
				{count > 0 && (
					<h1 className="mb-8 text-3xl leading-tight font-semibold wrap-anywhere md:text-5xl">
						{count} {count === 1 ? "result" : "results"} for “{query.trim()}”
					</h1>
				)}
				{people.length > 0 && (
					<ul className="mb-10 flex flex-wrap gap-2">
						{people.map(({ name, slug }) => (
							<li key={slug}>
								<Link to={`/by/${slug}`} className="chip">
									{name}
								</Link>
							</li>
						))}
					</ul>
				)}
				{isGrouped && (
					<h2 className="mb-3 text-2xl font-semibold first-letter:uppercase">
						{KIND_TEXT[kind].plural}
					</h2>
				)}
				<Rows entries={best} />
				{isGrouped && (
					<h2 className="mt-12 mb-3 text-2xl font-semibold">Other matches</h2>
				)}
				<Rows entries={others} />
				{hasNothing && (
					<p className="text-3xl font-semibold wrap-anywhere">
						Nothing here matches “{query}”. If it should,{" "}
						<OutLink href={LIST_URL} className="underline">
							add it
						</OutLink>
						.
					</p>
				)}
			</div>
		</section>
	);
}
