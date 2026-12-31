import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readTopics } from "../../app/list.server.ts";
import { openTestPage } from "./open-test-page.ts";

const PHONE_WIDTH = 390;
const TABLET_WIDTH = 820;
const LAPTOP_WIDTH = 1024;
const PAGES = [
	"/",
	"/everything",
	"/by/ken-thompson",
	...readTopics().map(({ slug }) => `/${slug}`),
];

for (const path of PAGES) {
	test(`${path} runs without errors, fits the screen and is accessible`, async ({
		page,
	}) => {
		const problems: string[] = [];
		page.on("pageerror", ({ message }) => problems.push(message));
		page.on("console", (message) => {
			if (message.type() === "error") problems.push(message.text());
		});

		await openTestPage(page, path);

		const { violations } = await new AxeBuilder({ page }).analyze();
		expect(violations).toEqual([]);
		for (const width of [PHONE_WIDTH, TABLET_WIDTH, LAPTOP_WIDTH]) {
			await page.setViewportSize({ width, height: 800 });
			const contentWidth = await page.evaluate(() => document.body.scrollWidth);
			expect(contentWidth).toBe(width);
		}
		expect(problems).toEqual([]);
	});
}

test("a list reads without JavaScript, and shows no dead controls", async ({
	browser,
}) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();

	await page.goto("/compilers");

	await expect(
		page
			.locator("#entries")
			.getByRole("link", { name: /^Crafting Interpreters/ }),
	).toBeVisible();
	await expect(page.getByRole("searchbox")).toBeHidden();
	await expect(page.getByRole("checkbox").first()).toBeHidden();
	await expect(page.locator("figure")).toBeHidden();
});

test("a demo can be used and heard without a pointer", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openTestPage(page, "/programming");
	const demo = page.getByRole("application", {
		name: "One idea, six languages",
	});

	await demo.press("Enter");

	await expect(page.locator("figure").getByRole("status")).toHaveText(
		"The largest number that divides 12 and 9 is 3. Click for new numbers.",
	);
});
