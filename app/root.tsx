import displayFont from "@fontsource-variable/host-grotesk/files/host-grotesk-latin-wght-normal.woff2?url";
import labelFont from "@fontsource-variable/martian-mono/files/martian-mono-latin-standard-normal.woff2?url";
import {
	isRouteErrorResponse,
	Links,
	Meta,
	Outlet,
	Scripts,
	ScrollRestoration,
	useMatches,
} from "react-router";
import { programOf } from "@/topics/programs.ts";
import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = () => [
	{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
	...[displayFont, labelFont].map((href) => ({
		rel: "preload",
		as: "font" as const,
		type: "font/woff2",
		crossOrigin: "anonymous" as const,
		href,
	})),
];

export function Layout({ children }: { children: React.ReactNode }) {
	const page = useMatches().at(-1)?.loaderData as
		| { program?: string }
		| undefined;
	const { ground } = programOf(page?.program ?? "");

	return (
		<html lang="en" style={{ backgroundColor: ground }}>
			<head>
				<meta charSet="utf-8" />
				<meta
					name="viewport"
					content="width=device-width, initial-scale=1, viewport-fit=cover"
				/>
				<Meta />
				<Links />
				<noscript>
					<style>{"[data-scripted] { display: none }"}</style>
				</noscript>
			</head>
			<body className="font-sans antialiased">
				{children}
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	);
}

export default function App() {
	return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	const isMissing = isRouteErrorResponse(error) && error.status === 404;

	return (
		<main className="pad-page py-24">
			<h1 className="text-6xl font-extrabold tracking-tight">
				{isMissing ? "No such page" : "Something broke"}
			</h1>
			<a href="/" className="mt-8 inline-block text-xl underline">
				Go to the list
			</a>
		</main>
	);
}
