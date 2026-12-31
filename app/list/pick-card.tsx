import { clsx } from "clsx";
import type { Entry } from "@/list.server.ts";
import { Credit } from "./credit.tsx";
import { EntryLink } from "./entry-link.tsx";
import { KIND_TEXT } from "./kinds.ts";
import { Panel } from "./panel.tsx";

const unbroken = (title: string) => title.replace(/(?<=\w)-(?=\w)/g, "\u2011");

type Props = { entry: Entry; isBig: boolean };

export function PickCard({ entry, isBig }: Props) {
	return (
		<article
			className={clsx(
				"group relative flex flex-col gap-5",
				isBig
					? "md:col-span-12 lg:flex-row lg:items-end lg:gap-10"
					: "md:col-span-6",
			)}
		>
			<Panel
				entry={entry}
				className={clsx(
					"h-56 shrink-0",
					isBig ? "md:h-96 lg:w-[62%]" : "md:h-72",
				)}
			/>
			<div data-quiet className="flex min-w-0 flex-col gap-3">
				<p className="text-label">{KIND_TEXT[entry.kind].label}</p>
				<h3
					className={clsx(
						"leading-[1.02] font-semibold tracking-[-0.025em] text-balance",
						isBig ? "text-4xl md:text-5xl xl:text-6xl" : "text-3xl md:text-4xl",
					)}
				>
					<EntryLink
						url={entry.url}
						className="decoration-2 underline-offset-4 group-hover:underline"
					>
						{unbroken(entry.title)}
					</EntryLink>
				</h3>
				<p className="max-w-[44ch] text-lg leading-snug text-pretty">
					{entry.note}
				</p>
				<Credit entry={entry} />
			</div>
		</article>
	);
}
