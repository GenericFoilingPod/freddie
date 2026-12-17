// Live stock: the counts in _shop.js minus anything sold since STOCK_COUNTED_AT.
// Each paid order is saved by /api/stripe-webhook as one row in the Cloudflare D1 database
// bound as SALES_DB (table `sales`, keyed by the Checkout Session id), so Stripe retrying a
// webhook can't count a sale twice. D1 is on Cloudflare's free plan with no card needed; the
// database is created automatically on the first deploy. (Vercel Blob before Dec 2026.)
// Without the database (e.g. the local preview) it falls back to the _shop.js counts.
import { STOCK_COUNTED_AT, PRODUCTS, stockFor, variantKey } from './_shop.js';

// The Worker (worker/index.mjs) hands over the D1 database on each request
let db = null;
let tableReady = null;
export function setSalesDb(d) {
  if (d !== db) tableReady = null;
  db = d || null;
}
export const salesStoreReady = () => Boolean(db);
const soldKey = (productId, variant) => `${productId}::${variant}`;

function ensureTable() {
  tableReady ??= db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS sales (session_id TEXT PRIMARY KEY, items TEXT NOT NULL, hamper INTEGER NOT NULL DEFAULT 0, recorded_at TEXT NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS sales_recorded_at ON sales (recorded_at)'),
  ]).catch(err => { tableReady = null; throw err; });
  return tableReady;
}

// Shop pages ask for stock on every view; keep the answer for a minute so a burst of
// visitors (or bots) can't run through D1's free daily read allowance.
const CACHE_MS = 60 * 1000;
let cache = null;

// { "gfp-beanie::Chocolate": 2, ... } for sales since the last stock count
export async function loadSold() {
  if (!db) return {};
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.sold;
  await ensureTable();
  const since = new Date(STOCK_COUNTED_AT).toISOString();
  const { results } = await db.prepare('SELECT items FROM sales WHERE recorded_at >= ?').bind(since).all();

  const sold = {};
  for (const row of results) {
    for (const [productId, variant, qty] of JSON.parse(row.items)) {
      const key = soldKey(productId, variant);
      sold[key] = (sold[key] || 0) + qty;
    }
  }
  cache = { at: Date.now(), sold };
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
  if (!db) throw new Error('Sales database not available');
  await ensureTable();
  await db.prepare('INSERT OR IGNORE INTO sales (session_id, items, hamper, recorded_at) VALUES (?, ?, ?, ?)')
    .bind(sessionId, JSON.stringify(items), extra.hamper ? 1 : 0, new Date().toISOString())
    .run();
  cache = null;
}

