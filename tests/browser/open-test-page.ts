import { expect, type Page } from "@playwright/test";

export const openTestPage = async (page: Page, path: string) => {
	await page.goto(path);
	await expect(page.locator("[data-field=running]")).toBeAttached();
};
