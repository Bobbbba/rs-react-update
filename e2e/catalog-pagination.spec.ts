import { expect, test } from '@playwright/test';
import { CatalogPage } from './helpers/catalog.page';
import { mockRickAndMortyApi } from './helpers/mockApi';

test.beforeEach(async ({ page }) => {
  await mockRickAndMortyApi(page);
});

test('пагинация: переход на следующую и возврат на первую страницу', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.goto('?page=1');

  await catalog.expectPageNumber(1);
  await expect(catalog.characterCard('Rick Sanchez')).toBeVisible();
  await expect(catalog.prevButton).toBeDisabled();

  await catalog.nextButton.click();
  await expect(page).toHaveURL(/[?&]page=2/u);
  await catalog.expectPageNumber(2);
  await expect(catalog.characterCard('Character 6')).toBeVisible();
  await expect(catalog.prevButton).toBeEnabled();

  await catalog.prevButton.click();
  await expect(page).toHaveURL(/[?&]page=1/u);
  await catalog.expectPageNumber(1);
});
