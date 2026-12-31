import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openTestPage } from "./open-test-page.ts";

test("a search has its own address, and Escape goes back to the same place", async ({
	page,
}) => {
	await openTestPage(page, "/everything");
	await page.getByRole("heading", { name: "papers" }).scrollIntoViewIfNeeded();
	const place = await page.evaluate(() => scrollY);

	await page.keyboard.press("/");
	await page.keyboard.type("ostep");
	await expect(page).toHaveURL("/everything?q=ostep");
	await expect(
		page.getByRole("main").getByRole("listitem").first(),
	).toContainText("Operating Systems: Three Easy Pieces");

	await page.keyboard.press("Escape");
	await expect(page).toHaveURL("/everything");
	await expect.poll(() => page.evaluate(() => scrollY)).toBe(place);
});

test("a shared search opens with its results, and they are accessible", async ({
	page,
}) => {
	await openTestPage(page, "/algorithms?q=books");

	await expect(
		page.getByRole("heading", { name: /results for “books”/ }),
	).toBeVisible();
	const { violations } = await new AxeBuilder({ page }).analyze();
	expect(violations).toEqual([]);
});

test("a phone searches from the menu", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openTestPage(page, "/hardware");

	await page.getByRole("button", { name: "/ search" }).click();
	await page.keyboard.type("quantum");
	const result = page.getByRole("link", { name: /Quantum Country/ });
	await expect(result).toBeVisible();
	await page.keyboard.press("Enter");

	await expect(result).toBeFocused();
});

test("the topic in the menu closes a search on its own page", async ({
	page,
}) => {
	await openTestPage(page, "/hardware?q=quantum");
	await expect(
		page.getByRole("heading", { name: /results? for “quantum”/ }),
	).toBeVisible();

	await page
		.getByRole("navigation")
		.getByRole("link", { name: "hardware" })
		.click();

	await expect(page).toHaveURL("/hardware");
	await expect(page.getByRole("searchbox")).toHaveValue("");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("hardware");
});

test("a list that does not load can be tried again", async ({ page }) => {
	await page.route("/list.json", (route) => route.abort(), { times: 1 });
	await openTestPage(page, "/?q=ostep");

	await page.getByRole("button", { name: "Try again" }).click();

	await expect(
		page.getByRole("heading", { name: /results? for “ostep”/ }),
	).toBeVisible();
});
