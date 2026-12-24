import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

export const APP_BASE = '/rs-react-update';

export class CatalogPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(query = '?page=1') {
    await this.page.goto(`${APP_BASE}/${query}`);
  }

  get heading() {
    return this.page.getByRole('heading', { name: /character catalog/iu });
  }

  get searchInput() {
    return this.page.getByLabel(/search characters/iu);
  }

  get searchButton() {
    return this.page.getByRole('button', { name: /^search$/iu });
  }

  get nextButton() {
    return this.page.getByRole('button', { name: 'Next' });
  }

  get prevButton() {
    return this.page.getByRole('button', { name: 'Prev' });
  }

  get pagination() {
    return this.page.getByRole('navigation', { name: /pagination/iu });
  }

  characterCard(name: string) {
    return this.page.getByRole('link', { name });
  }

  get detailsAside() {
    return this.page.getByRole('complementary', { name: /character details/iu });
  }

  get closeDetailsLink() {
    return this.page.getByRole('link', { name: /close/iu });
  }

  async search(query: string) {
    await this.searchInput.fill(query);
    await this.searchButton.click();
  }

  async openCharacter(name: string) {
    await this.characterCard(name).click();
  }

  async expectPageNumber(pageNumber: number) {
    await expect(this.pagination).toContainText(`Page: ${pageNumber}`);
  }
}
