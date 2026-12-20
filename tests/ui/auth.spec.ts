import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { registerTestUser } from '../../utils/authApi';

test.describe('Authentication', () => {
  test(
    'valid customer login via UI redirects to account page',
    { tag: ['@smoke', '@regression'] },
    async ({ page, request }) => {
      test.skip(
        !!process.env.CI,
        'Cloudflare Turnstile bot protection blocks headless CI runners on /account'
      );

      const user = await registerTestUser(request);
      const loginPage = new LoginPage(page);
      await loginPage.goto();

      await loginPage.login(user.email, user.password);

      await expect(page).toHaveURL(/\/account/);
      await expect(loginPage.accountHeading).toBeVisible();
      await expect(loginPage.navMenu).toBeVisible();
      await expect(loginPage.navMenu).toContainText(`${user.firstName} ${user.lastName}`);
    }
  );

  test(
    'invalid credentials show an authentication error message',
    { tag: '@regression' },
    async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();

      await loginPage.login(
        `invalid-ui-${Date.now()}@example.com`,
        'wrong-password-123'
      );

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.errorMessage).toContainText('Invalid email or password');
    }
  );
});
