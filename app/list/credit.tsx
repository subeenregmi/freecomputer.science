import type { Entry } from "@/list.server.ts";
import { Byline } from "./byline.tsx";
import { Domain } from "./domain.tsx";

export function Credit({ entry }: { entry: Entry }) {
	return (
		<p className="text-sm">
			By <Byline by={entry.by} />
			<br />
			<Domain url={entry.url} />
		</p>
	);
}
