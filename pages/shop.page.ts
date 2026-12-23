import type { Locator, Page } from '@playwright/test';

// Page Object Model: selectors and user actions are centralized here.
export class ShopPage {
  readonly products: Locator;
  readonly cart: Locator;
  readonly searchBox: Locator;
  readonly cartTotal: Locator;
  readonly emptyCart: Locator;
  readonly email: Locator;
  readonly checkoutButton: Locator;
  readonly checkoutError: Locator;
  readonly checkoutResult: Locator;
  readonly catalogStatus: Locator;

  constructor(readonly page: Page) {
    this.products = page.getByRole('list', { name: 'Products', exact: true });
    this.cart = page.getByRole('list', { name: 'Cart items' });
    this.searchBox = page.getByRole('searchbox', { name: 'Search products' });
    this.cartTotal = page.getByTestId('cart-total');
    this.emptyCart = page.getByText('Your cart is empty.');
    this.email = page.getByLabel('Email address');
    this.checkoutButton = page.getByRole('button', { name: 'Place demo order' });
    this.checkoutError = page.getByRole('alert');
    this.checkoutResult = page.getByRole('status', { name: 'Checkout result' });
    this.catalogStatus = page.locator('#catalog-status');
  }

  async open() { await this.page.goto('/'); }
  async search(query: string) { await this.searchBox.fill(query); }

  product(name: string) {
    return this.products.getByRole('listitem').filter({
      has: this.page.getByRole('heading', { name, exact: true }),
    });
  }

  cartItem(name: string) {
    return this.cart.getByRole('listitem').filter({
      has: this.page.getByRole('heading', { name, exact: true }),
    });
  }

  async add(name: string) {
    await this.product(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async remove(name: string) {
    await this.cartItem(name).getByRole('button', { name: 'Remove' }).click();
  }

  async placeOrder(address: string) {
    await this.email.fill(address);
    await this.checkoutButton.click();
  }
}
