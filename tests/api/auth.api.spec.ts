import { test, expect } from '@playwright/test';
import { loginViaApi, registerTestUser } from '../../utils/authApi';

test.describe('Auth API', () => {
  test(
    'POST /users/login with valid credentials returns 200 and an access_token',
    { tag: ['@smoke', '@regression'] },
    async ({ request }) => {
      const user = await registerTestUser(request);
      const { status, body } = await loginViaApi(
        request,
        user.email,
        user.password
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
        `invalid-${Date.now()}@example.com`,
        'wrong-password-123'
      );

      expect(status).toBe(401);
    }
  );
});
