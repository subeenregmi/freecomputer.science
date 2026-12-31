import { Link } from "react-router";
import { HeroKey } from "@/demo/demo.tsx";
import { partId } from "./links.ts";

const NAME_START = ["free", "computer"];
const FIRST_TOPIC = "programming";

export function HomeHeader({ partNames }: { partNames: string[] }) {
	return (
		<header data-region="">
			<div
				data-opener
				className="pad-page min-h-below-nav flex flex-col justify-between gap-10 pt-8 pb-8"
			>
				<h1
					aria-label="freecomputer.science"
					className="-ml-[0.04em] text-[20.5vw] leading-[0.82] font-bold tracking-[-0.02em] md:text-[min(14.4vw,32svh)]"
				>
					<span aria-hidden="true" className="md:flex">
						{NAME_START.map((part) => (
							<span key={part} data-letters className="block w-fit select-none">
								{part}
							</span>
						))}
					</span>
					<span
						aria-hidden="true"
						data-letters
						className="block w-fit select-none"
					>
						.science
					</span>
				</h1>
				<div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
					<div className="flex flex-col gap-5">
						<p className="max-w-[27ch] text-2xl leading-tight font-medium text-pretty md:text-[2.4rem]">
							<span data-quiet>
								A list of the best free books, courses, papers and tools for
								learning computer science.
							</span>
						</p>
						<p className="max-w-[46ch] text-lg leading-snug text-pretty md:text-xl">
							<span data-quiet>
								Every entry is picked by hand and links to someone else's work.
								New to all this? Start with{" "}
								<Link to={`/${FIRST_TOPIC}`} className="link-thickens">
									{FIRST_TOPIC}
								</Link>
								.
							</span>
						</p>
						<ul className="flex flex-wrap gap-2">
							{partNames.map((name) => (
								<li key={name}>
									<a
										href={`#${partId(name)}`}
										className="chip focus-visible:outline-offset-2"
									>
										{name}
									</a>
								</li>
							))}
						</ul>
					</div>
					<HeroKey />
				</div>
			</div>
		</header>
	);
}
