import type { Config } from "@react-router/dev/config";
import { readPagePaths } from "./app/list.server.ts";

export default {
	ssr: false,
	prerender: ["/list.json", "/sitemap.xml", ...readPagePaths()],
} satisfies Config;
