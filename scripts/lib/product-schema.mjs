// Product / ProductGroup / Offer JSON-LD rules (Google merchant listing requirements + our demo rules).
const AVAIL = new Set('BackOrder Discontinued InStock InStoreOnly LimitedAvailability MadeToOrder OnlineOnly OutOfStock PreOrder PreSale Reserved SoldOut'.split(' '));
const types = o => [].concat(o?.['@type'] || []);
export const flattenLd = x => Array.isArray(x) ? x.flatMap(flattenLd) : x?.['@graph'] ? flattenLd(x['@graph']) : [x];
/** "1 250,50 €" → 1250.5; null when there is no single readable amount. */
export function parseLtPrice(text) {
  const m = String(text ?? '').replace(/[\s  ]/g, '').match(/^(?:€)?(\d+)(?:[.,](\d{1,2}))?(?:€|EUR)?$/i);
  return m ? Number(`${m[1]}.${m[2] || 0}`) : null;
}
/** @returns {{blockers: string[], notes: string[], products: number}} */
export function validateProducts(ld, { mode = 'client', siteUrl = null, visiblePrice } = {}) {
  const blockers = [], notes = [], demo = mode === 'demo';
  const tops = ld.filter(o => types(o).some(t => t === 'Product' || t === 'ProductGroup'));
  if (!tops.length) return { blockers: ['no Product or ProductGroup JSON-LD'], notes, products: 0 };
  const prices = [];
  const offer = (o, who) => {
    if (types(o).includes('AggregateOffer')) { blockers.push(`${who}: AggregateOffer used – a shop's own product page needs Offer`); return; }
    if (!types(o).includes('Offer')) { blockers.push(`${who}: offers is not an Offer`); return; }
    const spec = [].concat(o.priceSpecification || [])[0];
    const raw = o.price ?? spec?.price, cur = o.priceCurrency ?? spec?.priceCurrency;
    if (!/^\d+(\.\d{1,2})?$/.test(String(raw ?? '')) || Number(raw) <= 0) blockers.push(`${who}: Offer price "${raw ?? ''}" must be a number above 0 with a dot, no currency sign`);
    else prices.push(Number(raw));
    if (cur !== 'EUR') blockers.push(`${who}: priceCurrency "${cur ?? ''}", expected "EUR"`);
    const av = String(o.availability || '').replace(/^https?:\/\/schema\.org\//, '');
    if (!av) blockers.push(`${who}: Offer availability missing (must follow real stock)`);
    else if (!AVAIL.has(av)) blockers.push(`${who}: availability "${o.availability}" is not a schema.org ItemAvailability value`);
    if (!o.url) notes.push(`${who}: Offer url missing`);
    else if (siteUrl && !String(o.url).startsWith(siteUrl)) blockers.push(`${who}: Offer url is not under siteUrl`);
    if (!demo) for (const k of ['shippingDetails', 'hasMerchantReturnPolicy']) if (!o[k]) notes.push(`${who}: Offer ${k} missing (recommended)`);
  };
  const product = (p, parent = {}) => {
    const who = `${types(p)[0]} "${p.name || parent.name || '?'}"`;
    if (!p.name && !parent.name) blockers.push(`${who}: name missing`);
    const imgs = [].concat(p.image || parent.image || []).map(i => typeof i === 'string' ? i : i?.url || i?.contentUrl);
    if (!imgs.length) blockers.push(`${who}: image missing`);
    else if (imgs.some(i => !/^https?:\/\//.test(i || ''))) (demo ? notes : blockers).push(`${who}: image must be an absolute URL`);
    if (!p.description && !parent.description) notes.push(`${who}: description missing`);
    if (!p.sku && !p.gtin && !p.mpn) notes.push(`${who}: no sku/gtin/mpn`);
    const offers = [].concat(p.offers || []);
    if (!offers.length) blockers.push(`${who}: offers missing`);
    offers.forEach(o => offer(o, who));
  };
  for (const t of tops) {
    if (types(t).includes('ProductGroup')) {
      const v = [].concat(t.hasVariant || []);
      if (!t.productGroupID) notes.push(`ProductGroup "${t.name}": productGroupID missing`);
      if (![].concat(t.variesBy || []).length) notes.push(`ProductGroup "${t.name}": variesBy missing`);
      if (!v.length) blockers.push(`ProductGroup "${t.name}": hasVariant is empty`);
      v.forEach(x => product(x, t));
    } else product(t);
    const s = JSON.stringify(t);
    if (demo && /"(aggregateRating|review)"/.test(s)) blockers.push(`"${t.name}": rating/review data in a demo would be invented`);
    if (!demo && s.includes('[DEMO')) blockers.push(`"${t.name}": JSON-LD contains [DEMO] data`);
  }
  if (visiblePrice !== undefined) {
    const v = parseLtPrice(visiblePrice);
    if (v === null) blockers.push(`visible price "${visiblePrice ?? ''}" not found or unreadable (seo.products.priceSelector)`);
    else if (prices.length && !prices.includes(v)) blockers.push(`visible price ${v} differs from Offer price ${prices.join(', ')}`);
  }
  return { blockers, notes, products: tops.length };
}
