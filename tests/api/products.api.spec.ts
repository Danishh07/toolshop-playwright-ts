import { test, expect } from '@playwright/test';

const API_BASE_URL = process.env.API_BASE_URL || 'https://api.practicesoftwaretesting.com';

interface Product {
  id: string;
  name: string;
  price: number;
}

interface ProductsResponse {
  data: Product[];
}

test.describe('Products API', () => {
  test(
    'GET /products returns 200 OK with non-empty product list and valid fields',
    { tag: ['@smoke', '@regression'] },
    async ({ request }) => {
      const response = await request.get(`${API_BASE_URL}/products`);
      expect(response.status()).toBe(200);
      expect(response.ok()).toBeTruthy();

      const body = (await response.json()) as ProductsResponse;
      expect(Array.isArray(body.data)).toBe(true);
      expect(body.data.length).toBeGreaterThan(0);

      for (const product of body.data) {
        expect(typeof product.id).toBe('string');
        expect(product.id.length).toBeGreaterThan(0);
        expect(typeof product.name).toBe('string');
        expect(product.name.trim().length).toBeGreaterThan(0);
        expect(typeof product.price).toBe('number');
        expect(product.price).toBeGreaterThan(0);
      }
    }
  );

  test(
    'GET /products/invalid-id-999 returns 404',
    { tag: '@regression' },
    async ({ request }) => {
      const response = await request.get(`${API_BASE_URL}/products/invalid-id-999`);
      expect(response.status()).toBe(404);
    }
  );
});
