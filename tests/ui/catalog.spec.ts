import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { ProductPage } from '../../pages/ProductPage';

test.describe('Product Catalog', () => {
  test(
    'homepage loads and displays product cards',
    { tag: ['@smoke', '@regression'] },
    async ({ page }) => {
      const homePage = new HomePage(page);
      await homePage.goto();

      await expect(homePage.productCards.first()).toBeVisible();
      const cardCount = await homePage.productCards.count();
      expect(cardCount).toBeGreaterThan(0);
    }
  );

  test(
    'search for a product returns matching results',
    { tag: ['@smoke', '@regression'] },
    async ({ page }) => {
      const query = 'Pliers';
      const homePage = new HomePage(page);
      await homePage.goto();
      await expect(homePage.productCards.first()).toBeVisible();

      await homePage.search(query);

      await expect(homePage.searchCaption).toContainText(`Searched for: ${query}`);
      await expect(homePage.productCards.first()).toBeVisible();

      const names = await homePage.productNames.allTextContents();
      expect(names.length).toBeGreaterThan(0);
      for (const name of names) {
        expect(name.toLowerCase()).toContain(query.toLowerCase());
      }
    }
  );

  test(
    'open product detail page and verify title, price, and Add to Cart button',
    { tag: '@regression' },
    async ({ page }) => {
      const homePage = new HomePage(page);
      const productPage = new ProductPage(page);

      await homePage.goto();
      await expect(homePage.productCards.first()).toBeVisible();

      const expectedName = (await homePage.productNames.first().textContent())?.trim() ?? '';
      expect(expectedName.length).toBeGreaterThan(0);

      await homePage.openProductByIndex(0);

      await expect(page).toHaveURL(/\/product\/.+/);
      await expect(productPage.title).toHaveText(expectedName);
      await expect(productPage.price).toBeVisible();
      await expect(productPage.price).toHaveText(/^\d+\.\d{2}$/);
      await expect(productPage.addToCartButton).toBeVisible();
      await expect(productPage.addToCartButton).toBeEnabled();
    }
  );

  test(
    'filtering by a category updates the displayed products',
    { tag: '@regression' },
    async ({ page }) => {
      const homePage = new HomePage(page);
      await homePage.goto();
      await expect(homePage.productCards.first()).toBeVisible();

      const initialNames = (await homePage.productNames.allTextContents()).map((n) => n.trim());

      await homePage.filterByCategory('Hammer');
      await expect(homePage.productCards.first()).toBeVisible();

      const filteredNames = (await homePage.productNames.allTextContents()).map((n) => n.trim());
      expect(filteredNames.length).toBeGreaterThan(0);
      expect(filteredNames).not.toEqual(initialNames);
      for (const name of filteredNames) {
        expect(name.toLowerCase()).toContain('hammer');
      }
    }
  );

  test(
    'searching for a non-existent product shows the empty-results state',
    { tag: '@regression' },
    async ({ page }) => {
      const homePage = new HomePage(page);
      await homePage.goto();
      await expect(homePage.productCards.first()).toBeVisible();

      await homePage.search('NonExistentToolXYZ999');

      await expect(homePage.noResultsMessage).toBeVisible();
      await expect(homePage.noResultsMessage).toContainText('There are no products found.');
      await expect(homePage.productCards).toHaveCount(0);
    }
  );
});
