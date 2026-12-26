// Page Object Model: selectors and user actions are centralized here.
export class ShopPage {
  constructor(page) {
    this.page = page;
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
  async search(query) { await this.searchBox.fill(query); }

  product(name) {
    return this.products.getByRole('listitem').filter({
      has: this.page.getByRole('heading', { name, exact: true }),
    });
  }

  cartItem(name) {
    return this.cart.getByRole('listitem').filter({
      has: this.page.getByRole('heading', { name, exact: true }),
    });
  }

  async add(name) {
    await this.product(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async remove(name) {
    await this.cartItem(name).getByRole('button', { name: 'Remove' }).click();
  }

  async placeOrder(address) {
    await this.email.fill(address);
    await this.checkoutButton.click();
  }
}
