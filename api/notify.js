// "Tell me when it's back": someone asks to hear about a sold-out item.
// Their email goes to the Mailchimp newsletter list, and the podcast inbox gets a note saying who wants what.
// Same spam checks as the contact form and newsletter sign-up. Email sending needs RESEND_API_KEY (Ben, already set).
import { PRODUCTS } from './_shop.js';

const MC = 'https://gmail.us12.list-manage.com/subscribe/post-json?u=0a5fd5ca7498cd5715ccaa6bc&id=929e2eace3';
const TRAP = 'b_0a5fd5ca7498cd5715ccaa6bc_929e2eace3';
const TO = process.env.CONTACT_TO || 'thegenericfoilingpod@gmail.com';
const FROM = process.env.CONTACT_FROM || 'GFP Website <onboarding@resend.dev>';
const MIN_SECONDS = 3;
const MAX_PER_HOUR = 6;
const seen = new Map();

const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const b = req.body && typeof req.body === 'object' ? req.body : {};

  if (clean(b.website, 200)) return res.status(200).json({ ok: true });                       // bots fill the hidden box

  const secs = (Date.now() - Number(b.t)) / 1000;
  if (!(secs >= MIN_SECONDS) || secs > 60 * 60 * 24) {
    return res.status(400).json({ error: secs > 0 && secs < MIN_SECONDS ? 'That was quick! Take a moment, then press the button again.' : 'This page has been open a while. Please refresh it and try again.' });
  }

  const email = clean(b.email, 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'That email address doesn’t look right.' });

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const recent = (seen.get(ip) || []).filter(x => now - x < 3600e3);
  if (recent.length >= MAX_PER_HOUR) return res.status(429).json({ error: 'Too many tries. Please try again in a bit.' });
  recent.push(now); seen.set(ip, recent);
  if (seen.size > 5000) seen.clear();

  const [local, domain] = email.split('@');
  if (/^(gmail|googlemail)\.com$/.test(domain) && (local.split('.').length - 1) >= 3) return res.status(200).json({ ok: true }); // invented Gmail addresses

  // What they want: the product's real name, plus whatever size/colour they'd picked
  const product = PRODUCTS.find(p => p.id === b.id);
  const choice = b.choice && typeof b.choice === 'object' ? b.choice : {};
  const wanted = product
    ? [product.name, ...Object.keys(product.options || {}).map(n => choice[n]).filter(v => typeof v === 'string' && (product.options[Object.keys(product.options).find(k => choice[k] === v)] || []).includes(v))].join(' / ')
    : clean(b.item, 100) || 'a sold-out item';

  // 1. Newsletter list (Mailchimp sends its own confirmation email)
  let subscribed = false;
  try {
    const r = await fetch(MC + '&EMAIL=' + encodeURIComponent(email) + '&' + TRAP + '=&c=cb', { headers: { 'User-Agent': 'Mozilla/5.0 GFP website' } });
    const json = JSON.parse((await r.text()).replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
    subscribed = json.result === 'success' || /already subscribed/i.test(String(json.msg || ''));
  } catch (err) { console.error('Mailchimp failed:', err); }

  // 2. A note to the podcast inbox so you know who wants what
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.ONLINE) return res.status(503).json({ error: 'That isn’t switched on yet. Please email us directly.' });
    console.log('\n[stock interest — preview only, not emailed]\n', email, 'wants', wanted, '\n');
    return res.status(200).json({ ok: true, preview: true });
  }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM, to: [TO], reply_to: email,
        subject: `Stock interest: ${wanted}`,
        text: `${email} wants to hear when this is back in stock:\n${wanted}\n\nNewsletter sign-up: ${subscribed ? 'sent to Mailchimp' : 'did not go through, add them by hand if you like'}`,
        html: `<p><b>${esc(email)}</b> wants to hear when this is back in stock:</p><p style="font-size:18px"><b>${esc(wanted)}</b></p><p>Newsletter sign-up: ${subscribed ? 'sent to Mailchimp' : 'did not go through, add them by hand if you like'}</p>`,
      }),
    });
    if (!r.ok) { console.error('Resend said', r.status, await r.text()); throw new Error('send failed'); }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Stock interest send failed:', err);
    return res.status(subscribed ? 200 : 502).json(subscribed ? { ok: true } : { error: 'Sorry, that didn’t go through. Please try again.' });
  }
}
