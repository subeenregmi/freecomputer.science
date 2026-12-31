import type { Program } from "./program.ts";

const files = import.meta.glob<Program>("./*/program.ts", {
	eager: true,
	import: "program",
});

const HOME = "home";

export const folders = Object.keys(files)
	.map((path) => path.split("/")[1])
	.sort((one, other) => Number(other === HOME) - Number(one === HOME));

export const programs = folders.map(
	(folder) => files[`./${folder}/program.ts`],
);

export const programIndex = (slug: string) =>
	Math.max(folders.indexOf(slug || HOME), 0);

export const programOf = (slug: string) => programs[programIndex(slug)];
