import { readPagePaths } from "@/list.server.ts";
import { SITE_URL } from "@/site/links.ts";

export const loader = () => {
	const pages = readPagePaths().map(
		(path) => `\t<url><loc>${SITE_URL}${path}</loc></url>`,
	);
	const sitemap = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...pages,
		"</urlset>",
	];

	return new Response(sitemap.join("\n"), {
		headers: { "Content-Type": "application/xml" },
	});
};
