import { expect, test } from '@playwright/test';
import { CatalogPage } from './helpers/catalog.page';
import { mockRickAndMortyApi } from './helpers/mockApi';

test.beforeEach(async ({ page }) => {
  await mockRickAndMortyApi(page);
});

test('открытие и закрытие панели деталей сохраняет page и search', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.goto('?page=1&search=Rick');

  await catalog.openCharacter('Rick Sanchez');
  await expect(page).toHaveURL(/\/character\/1\?page=1&search=Rick/u);

  await expect(catalog.detailsAside).toBeVisible();
  await expect(catalog.detailsAside.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(catalog.detailsAside).toContainText('Status: Alive');

  await catalog.closeDetailsLink.click();
  await expect(page).toHaveURL(/[?&]page=1/u);
  await expect(catalog.characterCard('Rick Sanchez')).toBeVisible();
});
