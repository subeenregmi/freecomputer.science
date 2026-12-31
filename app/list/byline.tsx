import type { NamePart } from "@/list.server.ts";
import { RowLink } from "./row-link.tsx";

export function Byline({ by }: { by: NamePart[] }) {
	return by.map(({ text, person }) =>
		person ? (
			<RowLink key={text} to={`/by/${person}`}>
				{text}
			</RowLink>
		) : (
			text
		),
	);
}
