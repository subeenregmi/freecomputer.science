import { Arrow } from "./arrow.tsx";

export const domainOf = (url: string) =>
	new URL(url).hostname.replace(/^www\./, "");

export function Domain({ url }: { url: string }) {
	return (
		<span className="text-label wrap-anywhere max-md:text-[0.62rem]">
			{domainOf(url)}{" "}
			<span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
				<Arrow isOutward />
			</span>
		</span>
	);
}
