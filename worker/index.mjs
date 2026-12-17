// Cloudflare Worker for the Generic Foiling Podcast site (moved off Vercel, Dec 2026).
// - public/ is served as static files (clean URLs: /about serves about.html).
// - The redirects and rewrites that used to live in vercel.json are below.
// - /api/* runs the same api/*.js handlers as before, through a small stand-in for
//   Vercel's req/res helpers, so the handlers themselves barely changed.
// - Shop sales (was Vercel Blob) are stored in the D1 database bound as SALES_DB.
// - www.genericfoilingpod.com redirects to genericfoilingpod.com.

import checkout from '../api/checkout.js';
import contact from '../api/contact.js';
import episode from '../api/episode.js';
import blogPost from '../api/blog-post.js';
import hamperCheckout from '../api/hamper-checkout.js';
import hamperProducts from '../api/hamper-products.js';
import newsletterIssuePage from '../api/newsletter-issue-page.js';
import newsletters from '../api/newsletters.js';
import notify from '../api/notify.js';
import oldEpisode from '../api/old-episode.js';
import productPage from '../api/product-page.js';
import rss from '../api/rss.js';
import shop from '../api/shop.js';
import sitemap from '../api/sitemap.js';
import spotify from '../api/spotify.js';
import stripeWebhook from '../api/stripe-webhook.js';
import subscribe from '../api/subscribe.js';
import { setSalesDb } from '../api/_stock.js';

const API = {
  'checkout': checkout, 'contact': contact, 'episode': episode, 'blog-post': blogPost,
  'hamper-checkout': hamperCheckout, 'hamper-products': hamperProducts,
  'newsletter-issue-page': newsletterIssuePage, 'newsletters': newsletters, 'notify': notify,
  'old-episode': oldEpisode, 'product-page': productPage, 'rss': rss, 'shop': shop,
  'sitemap': sitemap, 'spotify': spotify, 'stripe-webhook': stripeWebhook, 'subscribe': subscribe,
};

// Same order and meaning as the old vercel.json "redirects" (first match wins).
// [pattern, destination(match, url), permanent]
const REDIRECTS = [
  [/^\/support(\.html)?$/, () => '/shop#support', false],
  [/^\/costs$/, () => '/start#costs', false],
  [/^\/archives\/album(\/.*)?$/, () => '/episodes', true],
  [/^\/archives\/series(\/.*)?$/, () => '/episodes', true],
  [/^\/archives\/author(\/.*)?$/, () => '/about', true],
  [/^\/archives\/podcast(?:\/(.*))?$/, m => `/api/old-episode?slug=${m[1] || ''}`, false],
  [/^\/archives(\/.*)?$/, () => '/blog', true],
  [/^\/episodes-list$/, () => '/episodes', true],
  [/^\/about-us$/, () => '/about', true],
  [/^\/product\/gfp-logo-tee$/, () => '/shop', true],
  [/^\/product\/womens-gfp-logo-tee$/, () => '/product?id=gfp-womens-logo-tee', true],
  [/^\/product\/mens-wang-lordz-logo-tee$/, () => '/product?id=gfp-wang-lordz-tee', true],
  [/^\/product\/the-famous-gfp-beanie$/, () => '/product?id=gfp-beanie', true],
  [/^\/product\/.+$/, () => '/shop', true],
  [/^\/product-category(\/.*)?$/, () => '/shop', true],
  [/^\/cart$/, () => '/shop#basket', true],
  [/^\/checkout$/, () => '/shop#basket', true],
  [/^\/my-account$/, () => '/shop', true],
  [/^\/product$/, (m, url) => (url.searchParams.has('id') ? null : '/shop'), false],
];

// The old vercel.json "rewrites": the address stays, a function answers
function rewrite(url) {
  const p = url.pathname;
  if (p === '/sitemap.xml') return ['sitemap', {}];
  const ep = p.match(/^\/episode\/([^/]+)\/?$/);
  if (ep) return ['episode', { slug: decodeURIComponent(ep[1]) }];
  if (p === '/blog-post') return ['blog-post', {}];
  if (p === '/product') return ['product-page', {}];
  if (p === '/newsletter-issue') return ['newsletter-issue-page', {}];
  const api = p.match(/^\/api\/([a-z-]+)\/?$/);
  if (api) return [api[1], {}];
  return null;
}

async function parseBody(request, raw) {
  if (!raw.length) return undefined;
  const type = request.headers.get('content-type') || '';
  const text = new TextDecoder().decode(raw);
  if (type.includes('application/json')) { try { return JSON.parse(text); } catch { return text; } }
  if (type.includes('application/x-www-form-urlencoded')) return Object.fromEntries(new URLSearchParams(text));
  return text;
}

// Runs a Vercel-style handler(req, res) and turns what it wrote into a Response
async function runHandler(handler, request, url, extraQuery) {
  const raw = ['GET', 'HEAD'].includes(request.method) ? new Uint8Array() : new Uint8Array(await request.arrayBuffer());
  const headers = Object.fromEntries([...request.headers].map(([k, v]) => [k.toLowerCase(), v]));
  headers['x-forwarded-for'] = request.headers.get('cf-connecting-ip') || headers['x-forwarded-for'] || '';
  const req = {
    method: request.method,
    url: url.pathname + url.search,
    headers,
    query: { ...Object.fromEntries(url.searchParams), ...extraQuery },
    body: await parseBody(request, raw),
    socket: {},
    async *[Symbol.asyncIterator]() { if (raw.length) yield Buffer.from(raw); },
  };

  let status = 200;
  const out = new Headers();
  let body = null;
  let done;
  const finished = new Promise(r => { done = r; });
  const res = {
    statusCode: 200,
    status(code) { status = code; this.statusCode = code; return this; },
    setHeader(k, v) { out.set(k, Array.isArray(v) ? v.join(', ') : String(v)); return this; },
    getHeader(k) { return out.get(k); },
    writeHead(code, h = {}) { status = code; for (const [k, v] of Object.entries(h)) out.set(k, String(v)); return this; },
    send(b) {
      if (b !== null && typeof b === 'object' && !(b instanceof Uint8Array)) return this.json(b);
      body = b; done(); return this;
    },
    json(obj) { if (!out.has('content-type')) out.set('content-type', 'application/json; charset=utf-8'); body = JSON.stringify(obj); done(); return this; },
    end(b) { if (b !== undefined) body = b; done(); return this; },
    redirect(a, b) { const [code, loc] = typeof a === 'number' ? [a, b] : [307, a]; status = code; out.set('location', loc); done(); return this; },
  };

  await Promise.race([Promise.resolve(handler(req, res)).then(() => done()), finished]);
  await finished;
  if (status === 200 && res.statusCode !== 200) status = res.statusCode;
  return new Response(request.method === 'HEAD' ? null : body, { status, headers: out });
}

export default {
  async fetch(request, env) {
    setSalesDb(env.SALES_DB);
    const url = new URL(request.url);

    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }

    for (const [pattern, dest, permanent] of REDIRECTS) {
      const m = url.pathname.match(pattern);
      if (!m) continue;
      const to = dest(m, url);
      if (to) return Response.redirect(new URL(to, url).toString(), permanent ? 308 : 307);
      break;
    }

    let response;
    const target = rewrite(url);
    if (target && API[target[0]]) {
      try {
        response = await runHandler(API[target[0]], request, url, target[1]);
      } catch (err) {
        console.error('api', target[0], err);
        response = Response.json({ error: 'Something went wrong' }, { status: 500 });
      }
    } else if (target && url.pathname.startsWith('/api/')) {
      response = Response.json({ error: `No API route ${url.pathname}` }, { status: 404 });
    } else {
      response = await env.ASSETS.fetch(request);
    }

    // Keep search engines off the test address (was the generic-foiling-podcast.vercel.app rule)
    if (url.hostname.endsWith('.workers.dev')) {
      response = new Response(response.body, response);
      response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    }
    return response;
  },
};
