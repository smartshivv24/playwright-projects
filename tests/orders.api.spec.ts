import { test, expect } from '@playwright/test';

test.describe('Shop API contract', () => {
  test('GET /api/products returns catalog and positive integer prices', async ({ request }) => {
    const response = await request.get('/api/products');
    await expect(response).toBeOK();
    expect(response.headers()['content-type']).toContain('application/json');
    const products = await response.json();
    expect(products).toHaveLength(3);
    expect(products).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: 'bag', name: 'Travel backpack', priceCents: 4999 }),
    ]));
    for (const product of products) {
      expect(Number.isInteger(product.priceCents)).toBe(true);
      expect(product.priceCents).toBeGreaterThan(0);
    }
  });

  test('GET product returns 404 for an unknown product', async ({ request }) => {
    const response = await request.get('/api/products/missing-product');
    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: 'Product not found' });
  });

  test('POST order validates server-calculated total and confirmation', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: {
        email: 'qa@example.test',
        items: [{ id: 'bag', quantity: 1 }, { id: 'bottle', quantity: 2 }],
      },
    });
    expect(response.status()).toBe(201);
    expect(await response.json()).toEqual({
      orderId: 'DEMO-ORDER', status: 'confirmed', totalCents: 7997,
    });
  });

  test('POST order rejects invalid item quantity', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { email: 'qa@example.test', items: [{ id: 'bottle', quantity: 0 }] },
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: 'Invalid item or quantity' });
  });

  test('POST order rejects malformed JSON', async ({ request }) => {
    const response = await request.post('/api/orders', {
      headers: { 'Content-Type': 'application/json' },
      // Playwright serializes strings as JSON when content-type is JSON; use raw bytes.
      data: Buffer.from('{ malformed', 'utf8'),
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: 'Invalid JSON body' });
  });
});
