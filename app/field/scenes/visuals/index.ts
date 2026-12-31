import type { Visual } from "../pen.ts";
import { VISUALS } from "./names.ts";

const files = import.meta.glob<{ visual: Visual }>([
	"./*.ts",
	"!./index.ts",
	"!./names.ts",
]);

export const loadVisual = async (name: string) => {
	const isListed = (VISUALS as readonly string[]).includes(name);
	if (!isListed) return undefined;

	return (await files[`./${name}.ts`]()).visual;
};
