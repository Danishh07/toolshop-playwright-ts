import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { ProductPage } from '../../pages/ProductPage';
import { CartPage } from '../../pages/CartPage';
import { getAuthToken } from '../../utils/authApi';

test.describe('Cart & Checkout', () => {
  test(
    'add a product to cart and verify item name, quantity, and total price',
    { tag: ['@smoke', '@regression'] },
    async ({ page }) => {
      const homePage = new HomePage(page);
      const productPage = new ProductPage(page);
      const cartPage = new CartPage(page);

      await homePage.goto();
      await expect(homePage.productCards.first()).toBeVisible();
      await homePage.openProductByIndex(0);

      await expect(productPage.title).toBeVisible();
      const expectedName = (await productPage.title.textContent())?.trim() ?? '';
      const expectedPrice = (await productPage.price.textContent())?.trim() ?? '';
      expect(expectedName.length).toBeGreaterThan(0);
      expect(expectedPrice).toMatch(/^\d+\.\d{2}$/);

      await productPage.addToCartButton.click();
      await expect(cartPage.cartQuantityBadge).toHaveText('1');

      await cartPage.openCart();

      await expect(cartPage.itemTitles.first()).toContainText(expectedName);
      await expect(cartPage.itemQuantities.first()).toHaveValue('1');
      await expect(cartPage.cartTotal).toContainText(`$${expectedPrice}`);
    }
  );

  test(
    'hybrid API auth + UI Cash on Delivery checkout shows order confirmation',
    { tag: ['@smoke', '@regression'] },
    async ({ page, context, request }) => {
      const token = await getAuthToken(request);
      await context.addInitScript((authToken: string) => {
        window.localStorage.setItem('auth-token', authToken);
      }, token);

      const homePage = new HomePage(page);
      const productPage = new ProductPage(page);
      const cartPage = new CartPage(page);

      await homePage.goto();
      await expect(homePage.productCards.first()).toBeVisible();
      await homePage.openProductByIndex(0);

      await expect(productPage.addToCartButton).toBeVisible();
      await productPage.addToCartButton.click();
      await expect(cartPage.cartQuantityBadge).toHaveText('1');

      await cartPage.openCart();
      await cartPage.proceedToCheckout1Button.click();

      // Injected JWT skips the login form and enables proceeding directly to billing address
      await expect(cartPage.proceedToCheckout2Button).toBeVisible();
      await cartPage.proceedToCheckout2Button.click();

      await cartPage.fillBillingAddressIfMissing({
        country: 'Austria',
        postalCode: '1010',
        houseNumber: '98',
        street: 'Test street 98',
        city: 'Vienna',
        state: 'Vienna',
      });
      await expect(cartPage.proceedToCheckout3Button).toBeEnabled();
      await cartPage.proceedToCheckout3Button.click();

      await cartPage.completeCashOnDeliveryPayment();

      await expect(cartPage.orderConfirmation).toBeVisible();
      await expect(cartPage.orderConfirmation).toContainText('Thanks for your order!');
      await expect(cartPage.orderConfirmation).toContainText(/INV-\d+/);
    }
  );
});
