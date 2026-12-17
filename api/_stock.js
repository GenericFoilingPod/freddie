// Live stock: the counts in _shop.js minus anything sold since STOCK_COUNTED_AT.
// Each paid order is saved to Cloudflare R2 (bucket gfp-shop-sales, bound as SALES) as
// shop/sales/<checkout session id>.json by /api/stripe-webhook, so Stripe retrying a webhook
// can't count a sale twice. (Before Dec 2026 these lived in Vercel Blob.)
// Without the bucket (e.g. the local preview) it falls back to the _shop.js counts.
import { STOCK_COUNTED_AT, PRODUCTS, stockFor, variantKey } from './_shop.js';

const PREFIX = 'shop/sales/';

// The Worker (worker/index.mjs) hands over the R2 bucket on each request
let bucket = null;
export function setSalesBucket(b) { bucket = b || null; }
export const salesStoreReady = () => Boolean(bucket);
const soldKey = (productId, variant) => `${productId}::${variant}`;

// { "gfp-beanie::Chocolate": 2, ... } for sales since the last stock count
export async function loadSold() {
  if (!bucket) return {};
  const since = new Date(STOCK_COUNTED_AT);
  const keys = [];
  let cursor;
  do {
    const page = await bucket.list({ prefix: PREFIX, cursor });
    keys.push(...page.objects.filter(o => new Date(o.uploaded) >= since).map(o => o.key));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);

  const sold = {};
  const sales = await Promise.all(keys.map(k => bucket.get(k).then(o => o.json())));
  for (const sale of sales) {
    for (const [productId, variant, qty] of sale.items) {
      const key = soldKey(productId, variant);
      sold[key] = (sold[key] || 0) + qty;
    }
  }
  return sold;
}

export const stockLeft = (product, choice, sold) =>
  Math.max(0, stockFor(product, choice) - (sold[soldKey(product.id, variantKey(product, choice))] || 0));

// The same product with its stock counts reduced by what's sold
export function withLiveStock(product, sold) {
  const stock = {};
  for (const [variant, count] of Object.entries(product.stock)) {
    stock[variant] = Math.max(0, count - (sold[soldKey(product.id, variant)] || 0));
  }
  return { ...product, stock };
}

// items: [[productId, variant, qty], ...] as stored in the Checkout Session metadata
export async function recordSale(sessionId, items, extra = {}) {
  if (!bucket) throw new Error('Sales bucket not available');
  await bucket.put(`${PREFIX}${sessionId}.json`, JSON.stringify({ items, ...extra }), {
    httpMetadata: { contentType: 'application/json' },
  });
}

