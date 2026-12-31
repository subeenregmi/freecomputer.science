import type { ListedEntry } from "@/list.server.ts";
import { Byline } from "./byline.tsx";
import { Domain } from "./domain.tsx";
import { EntryLink } from "./entry-link.tsx";
import { RowLink } from "./row-link.tsx";
import { TickBox } from "./tick-box.tsx";

type Props = { entry: ListedEntry; hasTopic: boolean };

export function EntryRow({ entry, hasTopic }: Props) {
	const { title, url, note, by, topic } = entry;

	return (
		<li className="group text-label wide:grid-cols-[2.5rem_minmax(0,7fr)_minmax(0,4fr)_minmax(0,3fr)] relative grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-white/25 py-3 hover:border-white md:grid-cols-[2.5rem_minmax(0,7fr)_minmax(0,5fr)]">
			<TickBox url={url} title={title} />
			<div className="md:max-wide:row-span-2 col-start-2">
				<EntryLink
					url={url}
					className="font-bold underline-offset-3 group-hover:underline"
				>
					{title}
				</EntryLink>
				<p className="font-sans text-sm">{note}</p>
			</div>
			<p className="max-md:col-start-2 max-md:mt-1">
				<Byline by={by} />
				{hasTopic && (
					<>
						<span aria-hidden="true"> in </span>
						<RowLink to={`/${topic.slug}`}>{topic.name}</RowLink>
					</>
				)}
			</p>
			<p className="md:max-wide:col-start-3 wide:text-right max-md:col-start-2">
				<Domain url={url} />
			</p>
		</li>
	);
}
