import { defineConfig } from "@playwright/test";

const PREVIEW_ADDRESS = "http://localhost:4173";

export default defineConfig({
	testDir: "tests/browser",
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	reporter: process.env.CI ? "github" : "list",
	use: {
		baseURL: PREVIEW_ADDRESS,
		channel: "chrome",
		viewport: { width: 1280, height: 800 },
		launchOptions: { args: ["--enable-unsafe-swiftshader"] },
	},
	webServer: {
		command: "npm run preview -- --quiet",
		url: PREVIEW_ADDRESS,
		reuseExistingServer: !process.env.CI,
	},
});
