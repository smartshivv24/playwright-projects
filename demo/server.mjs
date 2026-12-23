import http from 'node:http';
import { readFile } from 'node:fs/promises';

const products = Object.freeze([
  { id: 'bag', name: 'Travel backpack', category: 'Travel', priceCents: 4999 },
  { id: 'bottle', name: 'Water bottle', category: 'Outdoors', priceCents: 1499 },
  { id: 'headphones', name: 'Headphones', category: 'Electronics', priceCents: 7999 },
]);

const sendJson = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
};

async function readJson(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 16_384) throw new Error('Request too large');
  }
  return JSON.parse(body);
}

const staticFiles = {
  '/': ['index.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/styles.css': ['styles.css', 'text/css'],
};

const server = http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  try {
    if (req.method === 'GET' && path === '/health') {
      return sendJson(res, 200, { status: 'ok' });
    }
    if (req.method === 'GET' && Object.hasOwn(staticFiles, path)) {
      const [file, contentType] = staticFiles[path];
      res.writeHead(200, { 'Content-Type': contentType + '; charset=utf-8' });
      return res.end(await readFile(new URL(file, import.meta.url)));
    }
    if (req.method === 'GET' && path === '/api/products') {
      return sendJson(res, 200, products);
    }
    if (req.method === 'GET' && path.startsWith('/api/products/')) {
      const product = products.find(item => item.id === path.split('/').at(-1));
      return product
        ? sendJson(res, 200, product)
        : sendJson(res, 404, { error: 'Product not found' });
    }
    if (req.method === 'POST' && path === '/api/orders') {
      let order;
      try {
        order = await readJson(req);
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON body' });
      }
      if (!order || typeof order.email !== 'string' ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) {
        return sendJson(res, 400, { error: 'Enter a valid email address' });
      }
      if (!Array.isArray(order.items) || !order.items.length) {
        return sendJson(res, 400, { error: 'Cart must contain at least one item' });
      }
      let totalCents = 0;
      for (const item of order.items) {
        const product = products.find(candidate => candidate.id === item?.id);
        if (!product || !Number.isSafeInteger(item.quantity) ||
            item.quantity < 1 || item.quantity > 99) {
          return sendJson(res, 400, { error: 'Invalid item or quantity' });
        }
        totalCents += product.priceCents * item.quantity;
      }
      // Stateless demo response: no personal data stored, no payment processed.
      return sendJson(res, 201, {
        orderId: 'DEMO-ORDER', status: 'confirmed', totalCents,
      });
    }
    return sendJson(res, 404, { error: 'Not found' });
  } catch (error) {
    console.error(error);
    if (!res.headersSent) return sendJson(res, 500, { error: 'Unexpected error' });
    res.end();
  }
});

server.listen(4173, '127.0.0.1', () => {
  console.log('QA Shop practice app running on http://127.0.0.1:4173');
});
