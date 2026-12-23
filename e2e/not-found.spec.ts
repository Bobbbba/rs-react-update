import { expect, test } from '@playwright/test';
import { APP_BASE, CatalogPage } from './helpers/catalog.page';

test('неизвестный маршрут показывает 404 со ссылкой обратно', async ({ page }) => {
  await page.goto(`${APP_BASE}/unknown-route`);

  await expect(page.getByRole('heading', { name: /404/iu })).toBeVisible();
  await expect(page.getByText(/not exist|не существует/iu)).toBeVisible();

  await page.getByRole('link', { name: /return to catalog/iu }).click();
  await expect(page).toHaveURL(/[?&]page=1/u);

  const catalog = new CatalogPage(page);
  await expect(catalog.heading).toBeVisible();
});
