const productsEl = document.querySelector('#products');
const searchEl = document.querySelector('#search');
const catalogStatus = document.querySelector('#catalog-status');
const cartEl = document.querySelector('#cart');
const totalEl = document.querySelector('#total');
const emptyCartEl = document.querySelector('#empty-cart');
const checkout = document.querySelector('#checkout');
const email = document.querySelector('#email');
const errorEl = document.querySelector('#checkout-error');
const statusEl = document.querySelector('#checkout-status');

let products = [];
const cart = new Map();
const currency = cents => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD',
}).format(cents / 100);

function element(tag, text) {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}

function renderProducts() {
  productsEl.replaceChildren();
  const q = searchEl.value.toLowerCase().trim();
  const filtered = products.filter(item => item.name.toLowerCase().includes(q));
  catalogStatus.textContent = filtered.length
    ? `${filtered.length} products found`
    : 'No products found';
  for (const product of filtered) {
    const li = document.createElement('li');
    const add = element('button', 'Add to cart');
    add.addEventListener('click', () => {
      cart.set(product.id, Math.min(99, (cart.get(product.id) || 0) + 1));
      statusEl.hidden = true;
      errorEl.hidden = true;
      renderCart();
    });
    li.append(
      element('h3', product.name),
      element('p', product.category),
      element('p', currency(product.priceCents)),
      add,
    );
    productsEl.append(li);
  }
}

function renderCart() {
  cartEl.replaceChildren();
  let total = 0;
  for (const [id, quantity] of cart) {
    const product = products.find(item => item.id === id);
    const li = document.createElement('li');
    total += product.priceCents * quantity;
    const quantityEl = element('span', 'Quantity: ' + quantity);
    quantityEl.dataset.testid = 'quantity';
    const remove = element('button', 'Remove');
    remove.addEventListener('click', () => {
      cart.delete(id);
      renderCart();
    });
    li.append(
      element('h3', product.name),
      element('p', currency(product.priceCents * quantity)),
      quantityEl,
      remove,
    );
    cartEl.append(li);
  }
  emptyCartEl.hidden = cart.size > 0;
  totalEl.textContent = currency(total);
}

let loaded = false;
searchEl.addEventListener('input', () => {
  if (loaded) renderProducts();
});

async function loadProducts() {
  try {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error('Catalog request failed');
    products = await response.json();
    loaded = true;
    renderProducts();
  } catch {
    catalogStatus.textContent = 'Unable to load products. Please refresh.';
  }
}

checkout.addEventListener('submit', async event => {
  event.preventDefault();
  statusEl.hidden = true;
  errorEl.hidden = true;
  const button = checkout.querySelector('button');
  button.disabled = true;
  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.value,
        items: Array.from(cart, ([id, quantity]) => ({ id, quantity })),
      }),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || 'Unable to place demo order. Try again.');
    }
    const result = await response.json();
    cart.clear();
    renderCart();
    statusEl.textContent = `Order confirmed: ${result.orderId} (${currency(result.totalCents)})`;
    statusEl.hidden = false;
  } catch (error) {
    errorEl.textContent = error.message || 'Unable to place demo order. Try again.';
    errorEl.hidden = false;
  } finally {
    button.disabled = false;
  }
});

renderCart();
loadProducts();
