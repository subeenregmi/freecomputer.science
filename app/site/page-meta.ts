import { programOf } from "@/topics/programs.ts";
import { SITE_URL } from "./links.ts";

const SOCIAL_IMAGE = `${SITE_URL}/social.png`;

type Page = {
	title: string;
	description: string;
	path: string;
	program: string;
};

export const pageMeta = ({ title, description, path, program }: Page) => [
	{ title },
	{ name: "description", content: description },
	{ name: "theme-color", content: programOf(program).ground },
	{ tagName: "link", rel: "canonical", href: SITE_URL + path },
	{ property: "og:type", content: "website" },
	{ property: "og:site_name", content: "freecomputer.science" },
	{ property: "og:url", content: SITE_URL + path },
	{ property: "og:title", content: title },
	{ property: "og:description", content: description },
	{ property: "og:image", content: SOCIAL_IMAGE },
	{ name: "twitter:card", content: "summary_large_image" },
];
