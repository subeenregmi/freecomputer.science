import type { Backdrop } from "./backdrop.ts";
import { folders } from "./programs.ts";

const files = import.meta.glob<Backdrop>("./*/backdrop.ts", {
	eager: true,
	import: "backdrop",
});

export const backdrops = folders.map((folder) => {
	const backdrop = files[`./${folder}/backdrop.ts`];
	if (!backdrop) throw new Error(`app/topics/${folder} has no backdrop.ts.`);

	return backdrop;
});
