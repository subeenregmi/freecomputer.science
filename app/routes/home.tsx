import { clsx } from "clsx";
import { Link } from "react-router";
import { Arrow } from "@/list/arrow.tsx";
import { groupedByKind, KIND_TEXT } from "@/list/kinds.ts";
import { StartCard } from "@/list/start-card.tsx";
import { Title } from "@/list/title.tsx";
import { TopicOpener } from "@/list/topic-opener.tsx";
import { readEntries, readParts } from "@/list.server.ts";
import { FooterLinks } from "@/site/footer.tsx";
import { groundOf } from "@/site/ground.ts";
import { EVERYTHING, partId } from "@/site/links.ts";
import { pageMeta } from "@/site/page-meta.ts";
import { revalidateOnNewPage } from "@/site/revalidate.ts";
import type { Route } from "./+types/home";

const TILE_COLUMNS = 42;

export const loader = () => {
	const entries = readEntries();

	return {
		program: "",
		total: entries.length,
		kinds: groupedByKind(entries).map(([kind, listed]) => ({
			kind,
			count: listed.length,
		})),
		parts: readParts().map(({ name, about, topics }) => ({
			name,
			about,
			topics: topics.map((topic) => ({
				name: topic.name,
				slug: topic.slug,
				about: topic.about,
				count: topic.entries.length,
				lead: topic.picks[0],
			})),
		})),
	};
};

export const shouldRevalidate = revalidateOnNewPage;

export const meta: Route.MetaFunction = () =>
	pageMeta({
		title: "freecomputer.science",
		description:
			"A hand-picked list of free books, courses, papers and tools for learning computer science.",
		path: "/",
		program: "",
	});

export default function Home({ loaderData }: Route.ComponentProps) {
	const { total, kinds, parts } = loaderData;

	return (
		<>
			<section
				data-region=""
				aria-label="What is on the list"
				className="pad-page py-20 md:py-28"
			>
				<h2 className="mb-12 max-w-[20ch] text-4xl leading-[1.02] font-semibold tracking-[-0.03em] text-balance md:text-7xl">
					<span data-quiet>
						{total} things to learn from, in {kinds.length} kinds
					</span>
				</h2>
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{kinds.map(({ kind, count }, index) => {
						const isPale = index % 2 === 0;

						return (
							<Link
								key={kind}
								to={`/${EVERYTHING}#${kind}`}
								data-box={isPale ? "page" : "screen"}
								className={clsx(
									"group flex flex-col gap-4 p-3 -outline-offset-2",
									isPale && "text-(--ground)",
								)}
							>
								<div
									aria-hidden="true"
									data-scene={kind}
									data-columns={TILE_COLUMNS}
									data-tone={isPale ? "page" : "screen"}
									className="h-76"
								/>
								<div className="px-2 pb-3">
									<h3 className="text-2xl font-semibold tracking-tight group-hover:underline">
										{count} {KIND_TEXT[kind].plural}
									</h3>
									<p className="mt-1 text-base leading-snug text-pretty">
										{KIND_TEXT[kind].about}
									</p>
								</div>
							</Link>
						);
					})}
				</div>
			</section>

			{parts.map((part) => (
				<div key={part.name}>
					<section
						id={partId(part.name)}
						data-region=""
						aria-label={part.name}
						className="pad-page flex min-h-[72svh] flex-col justify-end gap-6 py-20"
					>
						<h2 className="text-[clamp(3rem,11vw,11rem)] leading-[0.9] font-semibold tracking-[-0.04em]">
							<span data-quiet>{part.name}</span>
						</h2>
						<p className="max-w-[30ch] text-2xl leading-snug md:text-4xl">
							<span data-quiet>{part.about}</span>
						</p>
						<ul className="flex flex-wrap gap-x-6 gap-y-2 text-xl md:text-2xl">
							{part.topics.map(({ name, slug }) => (
								<li key={slug}>
									<Link to={`/${slug}`} data-quiet className="link-thickens">
										{name}
									</Link>
								</li>
							))}
						</ul>
					</section>

					{part.topics.map(({ name, slug, about, count, lead }) => (
						<section
							key={slug}
							data-region={slug}
							aria-label={name}
							style={groundOf(slug)}
						>
							<TopicOpener as="h2" name={name} slug={slug} about={about}>
								<div className="mt-auto flex flex-col gap-5 pt-2">
									<StartCard entry={lead} />
									<Link
										to={`/${slug}`}
										prefetch="intent"
										className="flex justify-between bg-white px-5 py-4 text-lg font-semibold text-(--ground) -outline-offset-4 hover:underline focus-visible:outline-current"
									>
										See all {count} in {name}
										<Arrow />
									</Link>
								</div>
							</TopicOpener>
						</section>
					))}
				</div>
			))}

			<footer data-region="">
				<div
					data-opener
					className="pad-page flex h-svh flex-col justify-between pt-24 pb-8"
				>
					<Title as="h2" lines={["EOF"]} />
					<div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
						<p className="max-w-[34ch] text-2xl leading-tight font-medium md:text-3xl">
							<span data-quiet>
								That is the whole field, once around. Nobody knows all of it.
								Pick one place and start.
							</span>
						</p>
						<FooterLinks />
					</div>
				</div>
			</footer>
		</>
	);
}
