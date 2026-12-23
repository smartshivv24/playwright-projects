import { test, expect } from '@playwright/test';
import { ShopPage } from '../pages/shop.page.js';

test.describe('Shopping experience', () => {
  test('loads product catalog and filters search results', async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.open();
    await expect(shop.products.getByRole('listitem')).toHaveCount(3);
    await shop.search('water');
    await expect(shop.products.getByRole('listitem')).toHaveCount(1);
    await expect(shop.product('Water bottle')).toBeVisible();
    await shop.search('not-a-product');
    await expect(shop.products.getByRole('listitem')).toHaveCount(0);
    await expect(shop.catalogStatus).toHaveText('No products found');
  });

  test('adds products, increments quantities and recalculates totals', async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.open();
    await shop.add('Water bottle');
    await shop.add('Water bottle');
    await shop.add('Travel backpack');
    await expect(shop.cartItem('Water bottle').getByTestId('quantity')).toHaveText('Quantity: 2');
    await expect(shop.cart.getByRole('listitem')).toHaveCount(2);
    await expect(shop.cartTotal).toHaveText('$79.97');
    await shop.remove('Water bottle');
    await expect(shop.cartItem('Water bottle')).toHaveCount(0);
    await expect(shop.cartTotal).toHaveText('$49.99');
    await shop.remove('Travel backpack');
    await expect(shop.emptyCart).toBeVisible();
    await expect(shop.cartTotal).toHaveText('$0.00');
  });

  test('places a demo order and clears the cart after HTTP 201', async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.open();
    await shop.add('Headphones');
    const responsePromise = page.waitForResponse(response =>
      response.url().endsWith('/api/orders') && response.request().method() === 'POST');
    await shop.placeOrder('qa@example.test');
    const response = await responsePromise;
    expect(response.status()).toBe(201);
    await expect(shop.checkoutResult).toHaveText('Order confirmed: DEMO-ORDER ($79.99)');
    await expect(shop.emptyCart).toBeVisible();
    await expect(shop.cartTotal).toHaveText('$0.00');
  });

  test('rejects an invalid email without clearing the cart', async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.open();
    await shop.add('Water bottle');
    await shop.placeOrder('invalid-email');
    await expect(shop.checkoutError).toHaveText('Enter a valid email address');
    await expect(shop.cartTotal).toHaveText('$14.99');
  });

  test('rejects checkout with an empty cart', async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.open();
    await shop.placeOrder('qa@example.test');
    await expect(shop.checkoutError).toHaveText('Cart must contain at least one item');
    await expect(shop.checkoutResult).toBeHidden();
  });

  test('shows a recoverable catalog error when inventory request fails', async ({ page }) => {
    await page.route('**/api/products', route =>
      route.fulfill({ status: 503, contentType: 'application/json', body: '{}' }));
    const shop = new ShopPage(page);
    await shop.open();
    await expect(shop.catalogStatus).toHaveText('Unable to load products. Please refresh.');
    await expect(shop.products.getByRole('listitem')).toHaveCount(0);
  });

  test('preserves cart when checkout API is unavailable', async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.open();
    await shop.add('Travel backpack');
    await page.route('**/api/orders', route =>
      route.fulfill({ status: 503, contentType: 'application/json', body: '{}' }));
    await shop.placeOrder('qa@example.test');
    await expect(shop.checkoutError).toHaveText('Unable to place demo order. Try again.');
    await expect(shop.cartItem('Travel backpack')).toBeVisible();
    await expect(shop.cartTotal).toHaveText('$49.99');
    await expect(shop.checkoutButton).toBeEnabled();
  });
});
