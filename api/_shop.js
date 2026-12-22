// The shop's products, stock and postage. One place to change all three: the shop page
// reads it through /api/shop, and /api/checkout checks every order against it.
// Files starting with "_" aren't routes on Vercel.

// Stock is keyed "Size|Colour" (or just "Colour" / "Size" when a product has one option).
// 0 shows as Sold out; 1 shows "Last one!".
// Tee-only photos are .webp cut-outs (no white background); they're shown whole on a soft panel.
// fit: shown on the product page. colourPhotos: the photo shown when that colour is picked.
// images: the first photo is the one on the shop page; the rest show on the product's own page.

// When the stock counts below were last checked. Online orders after this time are taken off
// them automatically (see _stock.js), so set it to now whenever you change any counts.
export const STOCK_COUNTED_AT = '2026-12-17T15:45:00Z'; // 17 Dec: the 33 online orders since 30 Nov are already taken off the counts below

export const PRODUCTS = [
  // ── New hamper-only products ─────────────────────────────────────────────
  {
    id: 'gfp-uhaul-tee',
    name: 'Uhaul Truck tee',
    price: 3000,
    hamperOnly: true, shopToo: true, // also on sale in the normal shop
    images: ['/img/shop/hamper-uhaul-tee-white-front.jpg', '/img/shop/hamper-uhaul-tee-black-front.jpg', '/img/shop/hamper-uhaul-tee-white-back.jpg', '/img/shop/hamper-uhaul-tee-black-back.jpg'],
    description: 'We love this one. The Uhaul has been our home in the states for all 3 of our trips so far and it was only fair we integrated it into our latest merch! The pictures of this tee are a bit crap at the minute but we promise you it\u2019s snazzy!',
    fit: 'Regular',
    options: { Size: ['M', 'L', 'XL'], Colour: ['Off White', 'Black'] },
    colourPhotos: { 'Off White': '/img/shop/hamper-uhaul-tee-white-front.jpg', 'Black': '/img/shop/hamper-uhaul-tee-black-front.jpg' },
    stock: { 'M|Off White': 1, 'L|Off White': 0, 'XL|Off White': 4, 'M|Black': 1, 'L|Black': 3, 'XL|Black': 1 }, // top-up added 14 Dec; one XL black taken out 17 Dec
  },
  {
    id: 'gfp-nwa-tee',
    name: 'NWA tee',
    price: 3500,
    hamperOnly: true, shopToo: true, // also on sale in the normal shop
    images: ['/img/shop/hamper-nwa-tee-coal-front.jpg', '/img/shop/hamper-nwa-tee-eucalyptus-front.jpg', '/img/shop/hamper-nwa-tee-coal-back.jpg', '/img/shop/hamper-nwa-tee-eucalyptus-back.jpg'],
    description: 'The NWA tee.',
    fit: 'Regular',
    options: { Size: ['M', 'L', 'XL'], Colour: ['Faded Coal', 'Faded Eucalyptus'] },
    colourPhotos: { 'Faded Coal': '/img/shop/hamper-nwa-tee-coal-front.jpg', 'Faded Eucalyptus': '/img/shop/hamper-nwa-tee-eucalyptus-front.jpg' },
    stock: { 'M|Faded Coal': 1, 'L|Faded Coal': 0, 'XL|Faded Coal': 4, 'M|Faded Eucalyptus': 0, 'L|Faded Eucalyptus': 1, 'XL|Faded Eucalyptus': 2 },
  },
  {
    id: 'gfp-secret-spot-tee',
    name: 'Secret Spot tee',
    price: 3000,
    hamperOnly: true, shopToo: true, // also on sale in the normal shop
    images: ['/img/shop/hamper-secret-spot-tee-burgundy-front.jpg', '/img/shop/hamper-secret-spot-tee-navy-front.jpg', '/img/shop/hamper-secret-spot-tee-burgundy-back.jpg', '/img/shop/hamper-secret-spot-tee-navy-back.jpg'],
    description: 'The Secret Spot tee.',
    fit: 'Regular',
    options: { Size: ['M', 'L', 'XL'], Colour: ['Faded Burgundy', 'Faded Navy'] },
    colourPhotos: { 'Faded Burgundy': '/img/shop/hamper-secret-spot-tee-burgundy-front.jpg', 'Faded Navy': '/img/shop/hamper-secret-spot-tee-navy-front.jpg' },
    stock: { 'M|Faded Burgundy': 2, 'L|Faded Burgundy': 3, 'XL|Faded Burgundy': 3, 'M|Faded Navy': 0, 'L|Faded Navy': 0, 'XL|Faded Navy': 2 },
  },
  {
    id: 'gfp-logo-tee-new',
    name: 'GFP logo tee',
    price: 2500,
    hamperOnly: true, shopToo: true, // also on sale in the normal shop
    images: ['/img/shop/hamper-logo-tee-black-front.jpg', '/img/shop/hamper-logo-tee-black-back.jpg'],
    description: 'The GFP logo tee.',
    fit: 'Regular',
    options: { Size: ['M', 'L', 'XL'] },
    stock: { M: 1, L: 0, XL: 1 },
  },
  {
    id: 'gfp-generic-foiling-cap',
    name: 'Generic Foiling cap',
    price: 2500,
    hamperOnly: true, shopToo: true, // also on sale in the normal shop
    images: ['/img/shop/hamper-gf-cap-wine-front.jpg', '/img/shop/hamper-gf-cap-navywhite-front.jpg', '/img/shop/hamper-gf-cap-greenblue-front.jpg', '/img/shop/hamper-gf-cap-navyyellow-front.jpg', '/img/shop/hamper-gf-cap-black-front.jpg'],
    description: 'The Generic Foiling 5-panel camp cap.',
    options: { Colour: ['Wine & Black', 'Navy & White', 'Grey, Blue & Green', 'Navy & Yellow', 'Black'] },
    colourPhotos: { 'Wine & Black': '/img/shop/hamper-gf-cap-wine-front.jpg', 'Navy & White': '/img/shop/hamper-gf-cap-navywhite-front.jpg', 'Grey, Blue & Green': '/img/shop/hamper-gf-cap-greenblue-front.jpg', 'Navy & Yellow': '/img/shop/hamper-gf-cap-navyyellow-front.jpg', 'Black': '/img/shop/hamper-gf-cap-black-front.jpg' },
    stock: { 'Wine & Black': 1, 'Navy & White': 2, 'Grey, Blue & Green': 2, 'Navy & Yellow': 0, 'Black': 2 }, // top-up added 14 Dec
  },
  {
    id: 'gfp-podcast-cap',
    name: 'GFP Podcast cap',
    price: 2500,
    hamperOnly: true, shopToo: true, // also on sale in the normal shop
    images: ['/img/shop/hamper-podcast-cap-wine-front.jpg', '/img/shop/hamper-podcast-cap-navywhite-front.jpg', '/img/shop/hamper-podcast-cap-greenblue-front.jpg', '/img/shop/hamper-podcast-cap-navyyellow-front.jpg', '/img/shop/hamper-podcast-cap-black-front.jpg'],
    description: 'The GFP Podcast 5-panel camp cap.',
    options: { Colour: ['Wine & Black', 'Navy & White', 'Grey, Blue & Green', 'Navy & Yellow', 'Black'] },
    colourPhotos: { 'Wine & Black': '/img/shop/hamper-podcast-cap-wine-front.jpg', 'Navy & White': '/img/shop/hamper-podcast-cap-navywhite-front.jpg', 'Grey, Blue & Green': '/img/shop/hamper-podcast-cap-greenblue-front.jpg', 'Navy & Yellow': '/img/shop/hamper-podcast-cap-navyyellow-front.jpg', 'Black': '/img/shop/hamper-podcast-cap-black-front.jpg' },
    stock: { 'Wine & Black': 3, 'Navy & White': 2, 'Grey, Blue & Green': 3, 'Navy & Yellow': 1, 'Black': 3 },
  },
  {
    id: 'gfp-coffee-bag',
    name: 'GFP Artisan Coffee',
    hamperName: 'Add another bag of coffee', // what the hamper's extras list calls it
    extraName: 'Extra bag of coffee',        // in the hamper basket, summary and Stripe
    price: 1000,
    extraPrice: 800, // normally £10, £8 with a hamper
    maxPerOrder: 3,  // keeps the parcel under the 2kg small-parcel limit
    hamperOnly: true, shopToo: true, // also on sale in the normal shop
    images: ['/img/shop/hamper-coffee-studio.jpg', '/img/shop/hamper-coffee-outdoor.jpg'],
    description: 'No Shit, this is really good. GFP Signature Blend coffee, 200g of great tasting artisan coffee beans.',
    more: 'A little bit of fun for the Christmas period. We found some great tasting coffee and put our own little spin on it.', // extra chat, on the product page only
    fit: '',
    options: { Size: ['200g'] },
    stock: { '200g': 9999 }, // plenty: no count kept
  },
  // ── Existing products ────────────────────────────────────────────────────
  {
    id: 'gfp-wang-lordz-tee',
    name: 'Mens Wang Lordz logo tee',
    price: 2000, wasPrice: 2500, extraPrice: 2000, // reduced from £25; hamper extra stays £20
    hamperExtra: true, // can also be added to the Christmas hamper as an extra
    images: ['/img/shop/wang-lordz-black.webp', '/img/shop/wang-lordz-blue.webp', '/img/shop/wang-lordz-lilac.webp', '/img/shop/worn-awsi-chat.jpg',
      '/img/shop/worn-reading.jpg', '/img/shop/worn-flitelab.jpg', '/img/shop/worn-truck.jpg', '/img/shop/worn-dinner.jpg', '/img/shop/worn-recording.jpg', '/img/shop/size-guide.jpg'],
    description: 'Represent the spirit of the Wang Lordz everywhere you go with the simple logo tee.',
    fit: 'Regular',
    options: { Size: ['Small', 'Medium', 'Large', 'X Large'], Colour: ['Blue', 'Black', 'Lilac'] },
    colourPhotos: { Black: '/img/shop/wang-lordz-black.webp', Blue: '/img/shop/wang-lordz-blue.webp', Lilac: '/img/shop/wang-lordz-lilac.webp' },
    stock: { 'Small|Black': 0, 'Medium|Blue': 2, 'Medium|Black': 0, 'X Large|Blue': 2, 'X Large|Black': 2, 'Large|Lilac': 1 },
  },
  {
    id: 'gfp-beanie',
    name: 'The Famous GFP Beanie',
    price: 1000, wasPrice: 1200, // shown as 'reduced from'
    images: ['/img/shop-beanie.jpg', '/img/shop/beanie-1.jpg', '/img/shop/beanie-2.jpg', '/img/shop/beanie-3.jpg', '/img/shop/beanie-4.jpg'],
    description: 'Just in time for Christmas – the best present a foiler could ever hope for! Our first range of headwear – simple, subtle, stylish….. how could you resist?!',
    options: { Colour: ['Chocolate', 'Charcoal', 'Navy', 'Burgundy'] },
    colourPhotos: { Chocolate: '/img/shop-beanie.jpg', Charcoal: '/img/shop/beanie-4.jpg', Navy: '/img/shop/beanie-1.jpg', Burgundy: '/img/shop/beanie-3.jpg' },
    stock: { Chocolate: 2, Charcoal: 1, Navy: 1, Burgundy: 0 },
  },
  {
    id: 'gfp-womens-logo-tee',
    name: 'Womens GFP logo tee',
    price: 2000, wasPrice: 2500, // shown as 'reduced from'
    images: ['/img/shop-womens-gfp-tee.jpg', '/img/shop/womens-tee.webp', '/img/shop/size-guide.jpg'],
    description: 'Ladies – Represent the spirit of GFP everywhere you go with the simple Orchid coloured logo tee! Relaxed fit, heavy weight 280 GSM 100% carded cotton, preshrunk.',
    fit: 'Relaxed',
    options: { Size: ['Small', 'Medium'] },
    stock: { Small: 1 },
  },
  {
    id: 'gfp-stickers',
    name: 'GFP sticker pack',
    price: 300,
    images: ['/img/shop/hamper-inc-stickers.jpg'],
    description: 'Three GFP stickers for the board, the van or the fridge: Finger Blaster, the GFP logo and Wang Lordz.',
    fit: '',
    options: { Pack: ['3 stickers'] },
    stock: { '3 stickers': 9 },
  },
  {
    id: 'gfp-air-freshener',
    name: 'GFP air freshener',
    price: 300,
    images: ['/img/shop/hamper-inc-airfreshener.jpg', '/img/shop/air-freshener-van.jpg'],
    description: 'Our black, heart-shaped GFP air freshener, to signify Freddie\u2019s love of foiling. Hang it in the van.',
    fit: '',
    options: { Pack: ['Black heart'] },
    stock: { 'Black heart': 50 },
  },
];

// Swatch colours (the dot people tap) and wearing photos (the crew in the tees) for the hamper range.
// lookbook: a list of worn photos per colour; null means there is no wearing photo of that colour yet,
// so the old hanging photo is used until there is one. card = the photo on the picker card.
const LOOK = n => `/img/shop/hamper-crew-${n}.jpg?v=3`;
const RANGE_EXTRAS = {
  'gfp-uhaul-tee': {
    swatches: { 'Off White': '#efece4', 'Black': '#141414' },
    wornCard: LOOK(2),
    lookbook: { card: LOOK(2), 'Black': [LOOK(2), LOOK(7), LOOK(4), LOOK(1)], 'Off White': null },
  },
  'gfp-nwa-tee': {
    swatches: { 'Faded Coal': '#3d3e40', 'Faded Eucalyptus': '#9a9a86' },
    wornCard: '/img/shop/nwa-worn-front.jpg', // title shot in the shop
    lookbook: { card: LOOK(3), 'Faded Eucalyptus': [LOOK(3), LOOK(1)], 'Faded Coal': null },
    shopWorn: ['/img/shop/nwa-worn-front.jpg', '/img/shop/nwa-worn-back.jpg'], // Faded Coal worn photos, shop pages only
  },
  'gfp-secret-spot-tee': {
    swatches: { 'Faded Burgundy': '#8b4650', 'Faded Navy': '#566078' },
    wornCard: LOOK(5),
    lookbook: { card: LOOK(5), 'Faded Navy': [LOOK(5), LOOK(1)], 'Faded Burgundy': null },
  },
  'gfp-logo-tee-new': {
    wornCard: '/img/shop/hamper-logo-worn-1.jpg?v=1',
    lookbook: { card: '/img/shop/hamper-logo-worn-1.jpg?v=1', worn: ['/img/shop/hamper-logo-worn-1.jpg?v=1', '/img/shop/hamper-logo-worn-2.jpg?v=2', '/img/shop/hamper-logo-worn-3.jpg?v=1', '/img/shop/hamper-logo-worn-4.jpg?v=1'] },
  },
  'gfp-generic-foiling-cap': {
    wornCard: '/img/shop/generic-foiling-cap-worn.jpg', // Liam in the wine and black one, from the podcast banner
    swatches: {
      'Wine & Black': 'linear-gradient(135deg, #6e2347 50%, #1d2748 50%)',
      'Navy & White': 'linear-gradient(135deg, #1d2a4a 50%, #f2f2f2 50%)',
      'Grey, Blue & Green': 'linear-gradient(135deg, #d9ec9a 34%, #1d2748 34% 67%, #a0a4a8 67%)',
      'Navy & Yellow': 'linear-gradient(135deg, #2f5d9a 50%, #d9a521 50%)',
      'Black': '#151a2b',
    },
  },
  'gfp-podcast-cap': {
    wornCard: LOOK(6), // Freddie wearing the navy and white one
    wornPos: 'center top', // keep the whole cap in shot
    swatches: {
      'Wine & Black': 'linear-gradient(135deg, #6e2347 50%, #1d2748 50%)',
      'Navy & White': 'linear-gradient(135deg, #1d2a4a 50%, #f2f2f2 50%)',
      'Grey, Blue & Green': 'linear-gradient(135deg, #d9ec9a 34%, #1d2748 34% 67%, #a0a4a8 67%)',
      'Navy & Yellow': 'linear-gradient(135deg, #2f5d9a 50%, #d9a521 50%)',
      'Black': '#151a2b',
    },
    lookbook: { card: '/img/shop/hamper-podcast-cap-navywhite-front.jpg', 'Navy & White': null, 'Wine & Black': null, 'Grey, Blue & Green': null, 'Navy & Yellow': null, 'Black': null },
  },
  'gfp-wang-lordz-tee': { noWorn: true, swatches: { 'Blue': '#5e7aa6', 'Black': '#141414', 'Lilac': '#b4a3c8' } },
};
for (const p of PRODUCTS) Object.assign(p, RANGE_EXTRAS[p.id] || {});

// Postage per order, in pence (Royal Mail Tracked). "small" is the large-letter rate: up to 2 tees,
// plus any stickers / air fresheners. "large" is the small-parcel rate: a hat, coffee, or 3+ tees.
export const SHIPPING = [
  { id: 'uk', label: 'UK', small: 300, large: 400, flat: 155, countries: ['GB'] }, // flat: stickers and air fresheners only go 2nd class large letter
  {
    id: 'europe', label: 'Europe', small: 1200, large: 1500,
    countries: ['IE', 'FR', 'DE', 'ES', 'PT', 'IT', 'NL', 'BE', 'LU', 'AT', 'CH', 'DK', 'SE', 'NO', 'FI', 'IS',
      'PL', 'CZ', 'SK', 'HU', 'SI', 'HR', 'GR', 'CY', 'MT', 'EE', 'LV', 'LT', 'RO', 'BG', 'MC', 'GI'],
  },
  { id: 'usa', label: 'USA', small: 1800, large: 2500, countries: ['US'] },
  { id: 'aus-nz', label: 'Australia / New Zealand', small: 2000, large: 2500, countries: ['AU', 'NZ'] },
];

// The Christmas hamper has its own flat postage (Royal Mail Tracked), whatever is in the box.
export const HAMPER_SHIPPING = SHIPPING.map(r => ({
  ...r,
  ...({ uk: { small: 400, large: 400 }, europe: { small: 1500, large: 1500 }, usa: { small: 2500, large: 2500 }, 'aus-nz': { small: 2500, large: 2500 } }[r.id]),
}));

// What an extra costs next to a hamper: normally £5 off its shop price, unless it has its own extraPrice
export const extraPriceOf = p => (p.extraPrice != null ? p.extraPrice : p.price - 500);

// Joke code: 'xfoils' (any capitals) ADDS 10% to the items total. Returns the extra pence, or 0 for any other code.
export const promoSurcharge = (code, itemsPence) =>
  /^\s*xfoils\s*$/i.test(String(code || '')) ? Math.round(itemsPence * 0.1) : 0;

export const variantKey = (product, choice) =>
  Object.keys(product.options).map(name => choice[name]).join('|');

export const stockFor = (product, choice) => product.stock[variantKey(product, choice)] || 0;

export const postageFor = (region, itemCount) => (itemCount >= 3 ? region.large : region.small);

// How an item travels: 'tee' (tees, caps and beanies) fits a large letter, two at most; 'flat' (stickers, air fresheners)
// slips in alongside, and anything else (coffee) needs the small parcel.
const FLAT_ITEMS = ['gfp-stickers', 'gfp-air-freshener'];
export const postClassOf = p => (p.id.includes('-tee') || p.id.endsWith('-cap') || p.id === 'gfp-beanie' ? 'tee' : FLAT_ITEMS.includes(p.id) ? 'flat' : 'parcel');
for (const p of PRODUCTS) p.post = postClassOf(p);

// Shop postage for a basket of [{ post, qty }]: large letter if it is only tees (2 max) and flat extras
export function shopPostage(region, lines) {
  const count = c => lines.filter(l => l.post === c).reduce((n, l) => n + l.qty, 0);
  const letter = count('parcel') === 0 && count('tee') <= 2 && count('flat') <= 6;
  if (letter && count('tee') === 0 && region.flat != null) return region.flat; // only stickers / air fresheners
  return letter ? region.small : region.large;
}
