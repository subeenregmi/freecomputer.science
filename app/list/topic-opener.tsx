import { clsx } from "clsx";
import { type ReactNode, useState } from "react";
import { Demo } from "@/demo/demo.tsx";
import type { Companion } from "@/list.server.ts";
import { programOf } from "@/topics/programs.ts";
import { CompanionLinks } from "./companion-links.tsx";
import { Title } from "./title.tsx";

type Props = {
	as: "h1" | "h2";
	name: string;
	slug: string;
	about: string;
	companions?: Companion[];
	children: ReactNode;
};

export function TopicOpener({
	as,
	name,
	slug,
	about,
	companions = [],
	children,
}: Props) {
	const [value, setValue] = useState(programOf(slug).control.initial);

	return (
		<div
			data-opener
			className="pad-page min-h-below-nav grid content-start gap-x-10 gap-y-8 pt-8 pb-16 md:grid-cols-12"
		>
			<div className="md:col-span-12">
				<Title as={as} lines={name.split(" ")} />
			</div>
			<div className="flex flex-col gap-8 md:col-span-4">
				<p className="text-2xl leading-tight font-medium text-pretty md:text-[2rem]">
					<span data-quiet>{about}</span>
				</p>
				{children}
			</div>
			<div
				className={clsx(
					"md:col-span-8",
					companions.length > 0 && "md:row-span-2",
				)}
			>
				<Demo slug={slug} value={value} onChange={setValue} />
			</div>
			{companions.length > 0 && (
				<CompanionLinks
					companions={companions.filter(
						({ choice = value }) => choice === value,
					)}
				/>
			)}
		</div>
	);
}
