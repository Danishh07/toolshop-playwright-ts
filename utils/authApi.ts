import { type APIRequestContext } from '@playwright/test';

export const API_BASE_URL =
  process.env.API_BASE_URL || 'https://api.practicesoftwaretesting.com';

export const DEFAULT_CUSTOMER_EMAIL =
  process.env.TEST_CUSTOMER_EMAIL || 'customer@practicesoftwaretesting.com';

export const DEFAULT_CUSTOMER_PASSWORD =
  process.env.TEST_CUSTOMER_PASSWORD || 'welcome01';

interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export async function loginViaApi(
  request: APIRequestContext,
  email: string = DEFAULT_CUSTOMER_EMAIL,
  password: string = DEFAULT_CUSTOMER_PASSWORD
): Promise<{ status: number; body: Partial<LoginResponse> }> {
  const response = await request.post(`${API_BASE_URL}/users/login`, {
    data: { email, password },
  });
  const body = (await response.json()) as Partial<LoginResponse>;
  return { status: response.status(), body };
}

export interface TestUserCredentials {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export async function registerTestUser(
  request: APIRequestContext
): Promise<TestUserCredentials> {
  const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const email = `qa.user.${uniqueId}@example.com`;
  const password = `TestPass!${uniqueId}`;
  const firstName = 'QA';
  const lastName = 'Tester';

  const registerResponse = await request.post(`${API_BASE_URL}/users/register`, {
    data: {
      first_name: firstName,
      last_name: lastName,
      email,
      password,
      dob: '1990-01-01',
      phone: '5551234567',
      address: {
        street: 'Test street 98',
        city: 'Vienna',
        state: 'Vienna',
        country: 'AT',
        postal_code: '1010',
      },
    },
  });

  if (!registerResponse.ok()) {
    throw new Error(
      `Test user registration failed (status ${registerResponse.status()}): ${await registerResponse.text()}`
    );
  }

  return { email, password, firstName, lastName };
}

export async function getAuthToken(
  request: APIRequestContext,
  email: string = DEFAULT_CUSTOMER_EMAIL,
  password: string = DEFAULT_CUSTOMER_PASSWORD
): Promise<string> {
  const loginAttempt = await loginViaApi(request, email, password);
  if (loginAttempt.status === 200 && loginAttempt.body.access_token) {
    return loginAttempt.body.access_token;
  }

  // Fallback: register a unique test user and log in with those credentials
  const fallbackUser = await registerTestUser(request);
  const fallbackLogin = await loginViaApi(request, fallbackUser.email, fallbackUser.password);
  if (fallbackLogin.status !== 200 || !fallbackLogin.body.access_token) {
    throw new Error(
      `Fallback user login failed with status ${fallbackLogin.status}`
    );
  }

  return fallbackLogin.body.access_token;
}
