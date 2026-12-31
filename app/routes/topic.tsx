import { data } from "react-router";
import { EntryList } from "@/list/entry-list.tsx";
import { PickCard } from "@/list/pick-card.tsx";
import { TopicOpener } from "@/list/topic-opener.tsx";
import { readTopics } from "@/list.server.ts";
import { ENTRIES_ID } from "@/site/links.ts";
import { pageMeta } from "@/site/page-meta.ts";
import { revalidateOnNewPage } from "@/site/revalidate.ts";
import type { Route } from "./+types/topic";

export const loader = ({ params }: Route.LoaderArgs) => {
	const topic = readTopics().find(({ slug }) => slug === params.topic);
	if (!topic) throw data(null, { status: 404 });

	return { program: topic.slug, topic };
};

export const shouldRevalidate = revalidateOnNewPage;

export const meta: Route.MetaFunction = ({ loaderData }) => {
	const { name = "", slug = "" } = loaderData?.topic ?? {};

	return pageMeta({
		title: `Learn ${name} for free | freecomputer.science`,
		description: `A hand-picked list of free books, courses, papers and tools for learning ${name}.`,
		path: `/${slug}`,
		program: slug,
	});
};

export default function TopicPage({ loaderData }: Route.ComponentProps) {
	const { name, slug, about, ideas, picks, companions, entries } =
		loaderData.topic;

	return (
		<>
			<section data-region={slug} aria-label={name}>
				<TopicOpener
					key={slug}
					as="h1"
					name={name}
					slug={slug}
					about={about}
					companions={companions}
				>
					<p>
						<a
							href={`#${ENTRIES_ID}`}
							data-quiet
							className="link-thickens text-xl font-semibold"
						>
							Jump to the list of {entries.length}
						</a>
					</p>
				</TopicOpener>

				<div className="pad-page pb-24">
					<h2 className="heading-medium mb-8">
						<span data-quiet>The main ideas</span>
					</h2>
					<ol
						data-quiet
						className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4"
					>
						{ideas.map((idea, index) => (
							<li key={idea.name} className="border-t border-white pt-3">
								<p className="text-label mb-6">{index + 1}</p>
								<h3 className="text-2xl font-semibold tracking-[-0.02em]">
									{idea.name}
								</h3>
								<p className="mt-2 text-lg leading-snug text-pretty">
									{idea.text}
								</p>
							</li>
						))}
					</ol>
				</div>
			</section>

			<section data-region={slug} aria-label={`This month in ${name}`}>
				<div
					data-box="lead"
					className="pad-page py-16 text-(--ground) md:py-20"
				>
					<h2 className="heading-large mb-10 w-fit">This month in {name}</h2>
					<div className="grid gap-x-10 gap-y-14 md:grid-cols-12">
						{picks.map((entry, index) => (
							<PickCard key={entry.url} entry={entry} isBig={index === 0} />
						))}
					</div>
				</div>
			</section>

			<section
				id={ENTRIES_ID}
				data-region={slug}
				aria-label={`Everything in ${name}`}
				className="pad-page pt-20"
			>
				<h2 className="heading-large mb-6">
					<span data-quiet>Everything in {name}</span>
				</h2>
				<EntryList entries={entries} hasTopic={false} />
			</section>
		</>
	);
}
