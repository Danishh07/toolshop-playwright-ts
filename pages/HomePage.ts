import { type Locator, type Page } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchSubmitButton: Locator;
  readonly searchResetButton: Locator;
  readonly searchCaption: Locator;
  readonly searchCompleted: Locator;
  readonly noResultsMessage: Locator;
  readonly filterCompleted: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.locator('[data-test="search-query"]');
    this.searchSubmitButton = page.locator('[data-test="search-submit"]');
    this.searchResetButton = page.locator('[data-test="search-reset"]');
    this.searchCaption = page.locator('[data-test="search-caption"]');
    this.searchCompleted = page.locator('[data-test="search_completed"]');
    this.noResultsMessage = page.locator('[data-test="no-results"]');
    this.filterCompleted = page.locator('[data-test="filter_completed"]');
    this.productCards = page.locator('a.card[data-test^="product-"]');
    this.productNames = this.productCards.locator('[data-test="product-name"]');
    this.productPrices = this.productCards.locator('[data-test="product-price"]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async search(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.searchSubmitButton.click();
    await this.searchCompleted.waitFor({ state: 'visible' });
  }

  async openProductByIndex(index = 0): Promise<void> {
    await this.productCards.nth(index).click();
  }

  async openProductByName(name: string): Promise<void> {
    await this.productCards
      .filter({ has: this.page.locator('[data-test="product-name"]', { hasText: name }) })
      .first()
      .click();
  }

  async filterByCategory(categoryName: string): Promise<void> {
    const escaped = categoryName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const checkbox = this.page
      .locator('label', { hasText: new RegExp(`^\\s*${escaped}\\s*$`) })
      .locator('input[type="checkbox"]');
    await checkbox.check();
    await this.filterCompleted.waitFor({ state: 'visible' });
  }
}
