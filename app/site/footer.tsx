import { OutLink } from "@/list/out-link.tsx";
import { LIST_URL } from "./links.ts";

export function FooterLinks() {
	return (
		<ul className="text-label flex flex-wrap gap-x-8 gap-y-2">
			<li>
				<OutLink href="https://subeenregmi.com" className="hover:underline">
					Made by subeenregmi.com
				</OutLink>
			</li>
			<li>
				<OutLink href={LIST_URL} className="hover:underline">
					Add to the list
				</OutLink>
			</li>
		</ul>
	);
}
