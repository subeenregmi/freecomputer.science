import { useRef } from "react";
import { Outlet, useMatches, useParams } from "react-router";
import type { Field } from "@/field/field.ts";
import FieldCanvas from "@/field/field-canvas.tsx";
import { TicksContext, useStoredTicks } from "@/list/ticks.ts";
import { readParts } from "@/list.server.ts";
import { FooterLinks } from "@/site/footer.tsx";
import { groundOf } from "@/site/ground.ts";
import { HomeHeader } from "@/site/home-header.tsx";
import { ENTRIES_ID, EVERYTHING, MAIN_ID } from "@/site/links.ts";
import { Nav } from "@/site/nav.tsx";
import { commandFor } from "@/site/search/commands.ts";
import { SearchResults } from "@/site/search/search-results.tsx";
import { useCommandEffect } from "@/site/search/use-command-effect.ts";
import { useSearch } from "@/site/search/use-search.ts";
import { useReadingRegion } from "@/site/use-reading-region.ts";
import { useShortcuts } from "@/site/use-shortcuts.ts";
import { useTitleJoke } from "@/site/use-title-joke.ts";
import type { Route } from "./+types/site";

export const loader = () => ({
	parts: readParts().map(({ name, topics }) => ({
		name,
		tabs: topics.map(({ name: topic, slug }) => ({ name: topic, slug })),
	})),
});

export const shouldRevalidate = () => false;

export default function SiteFrame({ loaderData }: Route.ComponentProps) {
	const { parts } = loaderData;
	const { topic, person } = useParams();
	const { pathname, loaderData: pageData } = useMatches().at(-1) as {
		pathname: string;
		loaderData?: { program?: string };
	};
	const program = pageData?.program ?? "";
	const isHome = pathname === "/";

	const field = useRef<Field>(null);
	const main = useRef<HTMLElement>(null);
	const searchBox = useRef<HTMLInputElement>(null);

	const ticks = useStoredTicks();
	const { query, isSearching, list, hasFailed, loadList, searchFor } =
		useSearch(main);
	const command = commandFor(query);

	const region = useReadingRegion(`${pathname} ${isSearching}`, program);
	const listTab = person ? null : (topic ?? EVERYTHING);
	const pageTab = isHome ? "" : listTab;
	const openTab = isHome ? region : pageTab;

	useShortcuts(field, searchBox);
	useCommandEffect(command, field, main);
	useTitleJoke();

	const focusFirstResult = () => main.current?.querySelector("a")?.focus();

	return (
		<TicksContext value={ticks}>
			<div style={groundOf(region)} className="relative isolate">
				<a
					href={`#${topic && !isSearching ? ENTRIES_ID : MAIN_ID}`}
					className="fixed top-2 left-2 z-30 -translate-y-24 bg-white px-4 py-3 font-semibold text-(--ground) focus-visible:translate-y-0"
				>
					Skip to the list
				</a>
				<FieldCanvas slug={pathname} field={field} />

				{isHome && <HomeHeader partNames={parts.map(({ name }) => name)} />}
				<Nav
					parts={parts}
					pageTab={pageTab}
					openTab={openTab}
					query={query}
					searchBox={searchBox}
					onSearch={searchFor}
					onSearchFocus={loadList}
					onOpenResults={focusFirstResult}
				/>
				<main ref={main} id={MAIN_ID}>
					{isSearching ? (
						<SearchResults
							query={query}
							list={list}
							hasFailed={hasFailed}
							onRetry={loadList}
							command={command}
							program={program}
						/>
					) : (
						<Outlet />
					)}
				</main>
				{!isHome && (
					<footer data-region={program} className="pad-page pt-16 pb-10">
						<FooterLinks />
					</footer>
				)}
			</div>
		</TicksContext>
	);
}
