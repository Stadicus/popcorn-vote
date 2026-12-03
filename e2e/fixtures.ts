import { test as base, type Page } from '@playwright/test';

/** Input before the app took over the server-rendered page is lost. */
async function interactive(page: Page) {
	await page.locator('html[data-interactive]').waitFor({ state: 'attached' });
}

/** `page` whose full page loads return only once the app reacts to input. */
export const test = base.extend({
	page: async ({ page }, use) => {
		const goto = page.goto.bind(page);
		const reload = page.reload.bind(page);
		page.goto = async (...args) => {
			const response = await goto(...args);
			await interactive(page);
			return response;
		};
		page.reload = async (...args) => {
			const response = await reload(...args);
			await interactive(page);
			return response;
		};
		await use(page);
	}
});

export { expect, type Page } from '@playwright/test';
