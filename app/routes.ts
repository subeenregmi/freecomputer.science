import {
	index,
	layout,
	type RouteConfig,
	route,
} from "@react-router/dev/routes";

export default [
	route("list.json", "routes/list.ts"),
	route("sitemap.xml", "routes/sitemap.ts"),
	layout("routes/site.tsx", [
		index("routes/home.tsx"),
		route("everything", "routes/everything.tsx"),
		route("by/:person", "routes/person.tsx"),
		route(":topic", "routes/topic.tsx"),
	]),
] satisfies RouteConfig;
