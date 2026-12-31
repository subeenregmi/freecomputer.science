import { expect, type Page, test } from "@playwright/test";
import { openTestPage } from "./open-test-page.ts";

const testEntry = (page: Page, title: string) =>
	page.locator("#entries").getByRole("listitem").filter({ hasText: title });

test.beforeEach(async ({ context, baseURL }) => {
	await context.route(
		(url) => url.origin !== baseURL,
		(route) => route.fulfill({ contentType: "text/html", body: "Outside" }),
	);
});

test("an entry opens in a new tab, and is ticked", async ({
	page,
	context,
}) => {
	await openTestPage(page, "/hardware");
	const entry = testEntry(page, "Nand to Tetris");
	const newTab = context.waitForEvent("page");

	await entry.getByRole("link", { name: /Nand to Tetris/ }).click();

	await expect((await newTab).getByText("Outside")).toBeVisible();
	await expect(page).toHaveURL("/hardware");
	await expect(entry.getByRole("checkbox")).toBeChecked();
	await expect(page.getByText(/^\S+ 1 of \d+ ticked/)).toBeVisible();
});

test("ticks from two tabs are both kept", async ({ page, context }) => {
	const otherTab = await context.newPage();
	await openTestPage(page, "/hardware");
	await openTestPage(otherTab, "/hardware");

	await testEntry(page, "Nand to Tetris").getByRole("checkbox").check();
	await expect(otherTab.getByText(/^\S+ 1 of \d+ ticked/)).toBeVisible();
	await otherTab.getByRole("checkbox").last().check();
	await page.reload();

	await expect(page.getByText(/^\S+ 2 of \d+ ticked/)).toBeVisible();
});

test("an author and a topic in a row open their own page", async ({ page }) => {
	await openTestPage(page, "/everything");

	await page.getByRole("link", { name: "Jez Swanson" }).click();
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		"JezSwanson",
	);

	await page.getByRole("main").getByRole("link", { name: "maths" }).click();
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("maths");

	await page.goBack();
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		"JezSwanson",
	);
});

test("the links beside a demo follow the choice in it", async ({ page }) => {
	await openTestPage(page, "/programming");
	const opener = page.locator("[data-opener]");
	const python = opener.getByRole("link", { name: /The Python Tutorial/ });
	const rust = opener.getByRole("link", { name: /The Rust Programming/ });
	await expect(python).toBeVisible();

	await opener.getByText("Rust", { exact: true }).click();

	await expect(rust).toBeVisible();
	await expect(python).toBeHidden();
});
