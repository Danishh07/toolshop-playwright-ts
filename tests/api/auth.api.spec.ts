import { test, expect } from '@playwright/test';
import {
  DEFAULT_CUSTOMER_EMAIL,
  DEFAULT_CUSTOMER_PASSWORD,
  loginViaApi,
} from '../../utils/authApi';

test.describe('Auth API', () => {
  test(
    'POST /users/login with valid credentials returns 200 and an access_token',
    { tag: ['@smoke', '@regression'] },
    async ({ request }) => {
      const { status, body } = await loginViaApi(
        request,
        DEFAULT_CUSTOMER_EMAIL,
        DEFAULT_CUSTOMER_PASSWORD
      );

      expect(status).toBe(200);
      expect(typeof body.access_token).toBe('string');
      expect((body.access_token ?? '').length).toBeGreaterThan(0);
      expect(body.token_type?.toLowerCase()).toBe('bearer');
    }
  );

  test(
    'POST /users/login with invalid password returns 401',
    { tag: '@regression' },
    async ({ request }) => {
      const { status } = await loginViaApi(
        request,
        DEFAULT_CUSTOMER_EMAIL,
        'wrong-password-123'
      );

      expect(status).toBe(401);
    }
  );
});
