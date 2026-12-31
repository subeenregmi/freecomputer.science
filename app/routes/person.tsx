import { data } from "react-router";
import { domainOf } from "@/list/domain.tsx";
import { EntryRow } from "@/list/entry-row.tsx";
import { OutLink } from "@/list/out-link.tsx";
import { FINE_COLUMNS } from "@/list/panel.tsx";
import { Title } from "@/list/title.tsx";
import { entriesBy, readPeople } from "@/list.server.ts";
import { pageMeta } from "@/site/page-meta.ts";
import { revalidateOnNewPage } from "@/site/revalidate.ts";
import type { Route } from "./+types/person";

export const loader = ({ params }: Route.LoaderArgs) => {
	const person = readPeople().find(({ slug }) => slug === params.person);
	if (!person) throw data(null, { status: 404 });

	const entries = entriesBy(person.slug);
	return { program: entries[0]?.topic.slug ?? "", person, entries };
};

export const shouldRevalidate = revalidateOnNewPage;

export const meta: Route.MetaFunction = ({ loaderData }) => {
	const { name = "", slug = "", about = "" } = loaderData?.person ?? {};

	return pageMeta({
		title: `${name} | freecomputer.science`,
		description:
			`${about} Free things by ${name} for learning computer science.`.trim(),
		path: `/by/${slug}`,
		program: loaderData?.program ?? "",
	});
};

export default function PersonPage({ loaderData }: Route.ComponentProps) {
	const { program, person, entries } = loaderData;
	const { name, about, site, works = [] } = person;

	return (
		<>
			<section data-region={program} aria-label={name}>
				<div
					data-opener
					className="pad-page flex min-h-[72svh] flex-col justify-between gap-12 pt-8 pb-16"
				>
					<Title as="h1" lines={name.split(" ")} />
					<div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
						<div className="flex flex-col items-start gap-6">
							{about && (
								<p className="max-w-[34ch] text-2xl leading-tight font-medium text-pretty md:text-4xl">
									<span data-quiet>{about}</span>
								</p>
							)}
							{site && (
								<OutLink
									href={site}
									className="bg-white px-5 py-3 text-lg font-semibold text-(--ground) hover:underline"
								>
									{domainOf(site)}
								</OutLink>
							)}
						</div>
						<div
							aria-hidden="true"
							data-scene="portrait"
							data-value={name}
							data-columns={FINE_COLUMNS}
							className="size-56 shrink-0 md:size-72"
						/>
					</div>
				</div>
			</section>

			<section
				data-region={program}
				aria-label={`On the list by ${name}`}
				className="pad-page pt-8"
			>
				<div data-quiet>
					<h2 className="heading-medium mb-6">On the list</h2>
					<ul>
						{entries.map((entry) => (
							<EntryRow key={entry.url} entry={entry} hasTopic />
						))}
					</ul>
					{works.length > 0 && (
						<>
							<h2 className="heading-medium mt-16 mb-6">Also made</h2>
							<ul className="flex flex-col gap-3 text-xl">
								{works.map(({ title, url }) => (
									<li key={url}>
										<OutLink
											href={url}
											className="underline underline-offset-4"
										>
											{title}
										</OutLink>
									</li>
								))}
							</ul>
						</>
					)}
				</div>
			</section>
		</>
	);
}
