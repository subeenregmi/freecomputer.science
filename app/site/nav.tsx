import { type KeyboardEvent, type RefObject, useEffect, useRef } from "react";
import { Link } from "react-router";
import { EVERYTHING } from "./links.ts";

type Tab = { name: string; slug: string };

type Props = {
	parts: { name: string; tabs: Tab[] }[];
	pageTab: string | null;
	openTab: string | null;
	query: string;
	searchBox: RefObject<HTMLInputElement | null>;
	onSearch: (text: string) => void;
	onSearchFocus: () => void;
	onOpenResults: () => void;
};

export function Nav({
	parts,
	pageTab,
	openTab,
	query,
	searchBox,
	onSearch,
	onSearchFocus,
	onOpenResults,
}: Props) {
	const tabList = useRef<HTMLUListElement>(null);
	const groups = [
		{
			name: "This site",
			tabs: [
				{ slug: "", name: "home" },
				{ slug: EVERYTHING, name: EVERYTHING },
			],
		},
		...parts,
	];

	useEffect(() => {
		const tab = tabList.current?.querySelector<HTMLElement>(
			`a[href="/${openTab}"]`,
		);
		if (!tab) return;

		tabList.current?.scrollTo({
			left: tab.offsetLeft - (innerWidth - tab.offsetWidth) / 2,
			behavior: "smooth",
		});
	}, [openTab]);

	const readKey = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === "Escape") onSearch("");
		if (event.key !== "Enter" && event.key !== "ArrowDown") return;

		event.preventDefault();
		onOpenResults();
	};

	return (
		<nav
			aria-label="Topics"
			className="text-label sticky top-0 z-20 flex bg-white text-(--ground) transition-colors duration-300"
		>
			<div className="flex min-w-0 grow">
				<ul
					ref={tabList}
					className="no-scrollbar flex grow overflow-x-auto pl-[calc(var(--spacing-page)-0.5rem)] max-md:mask-r-from-92% md:max-xl:flex-wrap"
				>
					{groups.map(({ name, tabs }) => (
						<li
							key={name}
							className="wide:not-first:ml-1.5 wide:not-first:pl-1.5 border-(--ground)/25 max-md:not-first:ml-1 max-md:not-first:border-l max-md:not-first:pl-1 xl:not-first:ml-1 xl:not-first:border-l xl:not-first:pl-1"
						>
							<ul aria-label={name} className="flex">
								{tabs.map((tab) => {
									const isPage = tab.slug === pageTab;
									const isOpen = tab.slug === openTab;

									return (
										<li key={tab.slug}>
											<Link
												to={`/${tab.slug}`}
												prefetch="intent"
												aria-current={
													isOpen ? (isPage ? "page" : "location") : undefined
												}
												className="h-nav wide:px-2 flex items-center px-1.5 whitespace-nowrap -outline-offset-4 hover:underline focus-visible:outline-current aria-[current]:bg-(--ground) aria-[current]:text-white"
											>
												{tab.name}
											</Link>
										</li>
									);
								})}
							</ul>
						</li>
					))}
				</ul>
				<button
					type="button"
					data-scripted
					onClick={() => searchBox.current?.focus({ preventScroll: true })}
					className="h-nav max-w-[40vw] shrink-0 truncate border-l border-(--ground)/25 px-4 font-bold -outline-offset-4 focus-visible:outline-current md:hidden"
				>
					/ {query || "search"}
				</button>
			</div>
			<label
				data-scripted
				className="h-nav wide:w-44 flex shrink-0 items-center gap-2 px-4 max-md:pointer-events-none max-md:absolute max-md:inset-0 max-md:bg-white max-md:opacity-0 max-md:focus-within:pointer-events-auto max-md:focus-within:opacity-100 md:w-36 md:focus-within:w-60"
			>
				<span aria-hidden="true">/</span>
				<input
					ref={searchBox}
					type="search"
					value={query}
					onFocus={onSearchFocus}
					onChange={(event) => onSearch(event.target.value)}
					onKeyDown={readKey}
					placeholder="Search"
					aria-label="Search the list"
					autoCapitalize="none"
					className="w-full bg-transparent outline-none placeholder:text-current placeholder:opacity-80 max-md:text-base"
				/>
			</label>
		</nav>
	);
}
