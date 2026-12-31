import { programOf } from "@/topics/programs.ts";

export const groundOf = (slug: string) => {
	const { ground, ink } = programOf(slug);

	return { "--ground": ground, "--ink": ink } as React.CSSProperties;
};
