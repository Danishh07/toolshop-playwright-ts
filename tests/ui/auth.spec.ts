import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DEFAULT_CUSTOMER_EMAIL, DEFAULT_CUSTOMER_PASSWORD } from '../../utils/authApi';

test.describe('Authentication', () => {
  test(
    'valid customer login via UI redirects to account page',
    { tag: ['@smoke', '@regression'] },
    async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();

      await loginPage.login(DEFAULT_CUSTOMER_EMAIL, DEFAULT_CUSTOMER_PASSWORD);

      await expect(page).toHaveURL(/\/account/);
      await expect(loginPage.accountHeading).toBeVisible();
      await expect(loginPage.navMenu).toBeVisible();
    }
  );

  test(
    'invalid credentials show an authentication error message',
    { tag: '@regression' },
    async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();

      await loginPage.login(DEFAULT_CUSTOMER_EMAIL, 'wrong-password-123');

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.errorMessage).toContainText('Invalid email or password');
    }
  );
});
