import type { ShouldRevalidateFunctionArgs } from "react-router";

export const revalidateOnNewPage = ({
	currentUrl,
	nextUrl,
}: ShouldRevalidateFunctionArgs) => currentUrl.pathname !== nextUrl.pathname;
