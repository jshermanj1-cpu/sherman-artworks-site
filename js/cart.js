/* ═══════════════════════════════════════════════════════════════
   cart.js - Shopping cart for Sherman Art Works
   Sprint 18 - WhatsApp-first cart, Phase A
   ═══════════════════════════════════════════════════════════════ */

// ── CART STORE ─────────────────────────────────────────────────
const CART_KEY = 'sa_cart';
const CART_PRICE_UPDATE_NOTICE_KEY = 'sa_launch_cart_updated';

// Product page per slug - lets cart items link back to their product page
// even for items added before the `page` field existed.
var _PAGE_BY_SLUG = {
  'glass-circle-candlesticks': 'candlesticks.html',
  'gold-colorful-glass-candlesticks': 'candlesticks.html',
  'burgundy-glass-candlesticks': 'candlesticks.html',
  'jerusalem-wine-horn': 'horn-goblets.html',
  'lion-of-judah-goblet': 'horn-goblets.html',
  'menorah-goblet': 'horn-goblets.html',
  'lion-of-judah-horn-goblet': 'horn-goblets.html',
  'menorah-horn-goblet': 'horn-goblets.html',
  'jerusalem-horn-goblet': 'horn-goblets.html',
  'black-stone-wine-horn': 'horn-goblets.html',
  'blue-stone-wine-horn': 'horn-goblets.html',
  'grapes-wine-horn': 'horn-goblets.html',
  'im-eshkachech-wine-horn': 'horn-goblets.html',
  'lion-and-jerusalem-wine-horn': 'horn-goblets.html',
  'jerusalem-letters-wine-horn': 'horn-goblets.html',
  'jerusalem-crown-wine-horn': 'horn-goblets.html',
  'lion-and-star-of-david-wine-horn': 'horn-goblets.html',
  'star-of-david-wine-horn': 'horn-goblets.html',
  'menorah-wine-horn': 'horn-goblets.html',
  'red-stones-wine-horn': 'horn-goblets.html',
  'personalised-wine-horn': 'horn-goblets.html',
  'glass-decorative-bowl': 'trays-bowls.html',
  'oryx-mezuzah': 'mezuzahs.html',
  'black-white-stripes-candlesticks': 'candlesticks.html',
  'gold-red-stripes-candlesticks': 'candlesticks.html',
  'green-dots-candlesticks': 'candlesticks.html',
  'black-white-dots-candlesticks': 'candlesticks.html',
  'white-glass-candlesticks': 'candlesticks.html',
  'clear-round-glass-candlesticks': 'candlesticks.html',
  'clear-rectangular-glass-candlesticks': 'candlesticks.html',
  'white-silver-plated-glass-candlesticks': 'candlesticks.html',
  'red-silver-plated-glass-candlesticks': 'candlesticks.html',
  'blue-silver-plated-glass-candlesticks': 'candlesticks.html',
  'green-silver-plated-glass-candlesticks': 'candlesticks.html',
  'black-silver-plated-glass-candlesticks': 'candlesticks.html',
  'blue-green-silver-plated-glass-candlesticks': 'candlesticks.html',
  'earth-silver-plated-glass-candlesticks': 'candlesticks.html',
  'white-silver-plated-glass-tray': 'trays-bowls.html',
  'red-silver-plated-glass-tray': 'trays-bowls.html',
  'blue-silver-plated-glass-tray': 'trays-bowls.html',
  'green-silver-plated-glass-tray': 'trays-bowls.html',
  'black-silver-plated-glass-tray': 'trays-bowls.html',
  'blue-green-silver-plated-glass-tray': 'trays-bowls.html',
  'black-havdalah-set': 'havdalah-sets.html',
  'blue-havdalah-set': 'havdalah-sets.html',
  'white-havdalah-set': 'havdalah-sets.html',
  'orange-havdalah-set': 'havdalah-sets.html',
  'ram-mezuzah': 'mezuzahs.html',
  'kudu-mezuzah': 'mezuzahs.html',
  'clear-glass-mezuzah': 'mezuzahs.html',
  'tall-blue-glass-cup': 'kiddush-cups.html',
  'tall-colorful-glass-cup': 'kiddush-cups.html',
  'tall-red-glass-cup': 'kiddush-cups.html',
  'low-white-glass-cup': 'kiddush-cups.html',
  'low-colorful-glass-cup': 'kiddush-cups.html',
  'ceramic-kiddush-cup': 'kiddush-cups.html',
  'colorful-glass-cup-and-plate': 'kiddush-cups.html',
  'kiddush-cup-plate': 'kiddush-cups.html',
  'custom-shofar': 'shofars.html',
  'custom-kudu-shofar': 'shofars.html'
};

// Fallback page for any other shofar (kudu-*, rams-*): shofars.html carries the
// whole catalogue, so the anchor always resolves there - and that is the URL the
// product JSON-LD and the merchant feed use as the product's canonical identity.
// Without this a shofar line added before entries carried a `page` was not a link
// at all, which is what "clicking the kudu does nothing" looked like.
function _shofarFallbackPage(slug) {
  return (slug.indexOf('kudu-') === 0 || slug.indexOf('rams-') === 0) ? 'shofars.html' : null;
}

// Hebrew symbol names for personalised items (page SYMBOL_HE maps are function-scoped).
// Includes the kudu-only engraved designs, so a kudu custom shofar in the cart
// shows its symbol in Hebrew instead of falling back to the English name.
var _SYMBOL_HE = {
  'Menorah': 'מנורה', 'Jerusalem': 'ירושלים', 'Star of David': 'מגן דוד',
  'Lion of Judah': 'אריה יהודה', 'Lions of Jerusalem': 'אריות ירושלים',
  'Hoshen Stones': 'אבני החושן', 'Jerusalem Lions with Menorah': 'ירושלים אריות עם מנורה',
  'Holy Ark': 'ארון הקודש', 'The Spies (Meraglim)': 'המרגלים',
  'Shofar Blowing': 'תקיעה בשופר', 'Other': 'אחר', 'No Symbol': 'ללא סמל'
};

// ── CUSTOM QUOTES ──────────────────────────────────────────────
// A one-time piece agreed with one customer and priced by hand, sent to them as
// a quote.html link. In the cart it is a line whose slug is "quote:<id>". The
// payments Worker prices that line from its own record of the quote, so nothing
// stored here decides what is charged - the figures below are only what is shown.
var QUOTE_PREFIX = 'quote:';
var QUOTE_NOTICE_KEY = 'sa_quote_removed';
// Shown for a quote that has no photo of its own.
var QUOTE_FALLBACK_PHOTO = 'WhatsApp_Image_2026-05-23_at_14.51.54_xv8lbd';

function isQuoteItem(item) {
  return !!(item && typeof item.slug === 'string' && item.slug.indexOf(QUOTE_PREFIX) === 0);
}

function _quoteId(item) {
  return isQuoteItem(item) ? item.slug.slice(QUOTE_PREFIX.length) : null;
}

function _quoteEntry(q) {
  var slug = QUOTE_PREFIX + q.id;
  var specEn = (q.spec_en && q.spec_en.length) ? q.spec_en : (q.spec_he || []);
  var specHe = (q.spec_he && q.spec_he.length) ? q.spec_he : (q.spec_en || []);
  return {
    slug: slug, key: slug, sku: q.sku || '', page: null,
    name_en: q.title_en || q.title_he, name_he: q.title_he || q.title_en,
    price_ils: q.price_ils, price_usd: q.price_usd,
    photo: (q.photos && q.photos[0]) || QUOTE_FALLBACK_PHOTO,
    qty: q.qty,
    meta: { quote_id: q.sku || '', spec: specEn, spec_he: specHe }
  };
}

// Adds a quote, or refreshes it when it is already in the cart. Never adds to
// the quantity: a quote is an offer for the quantity it was written for, and
// the Worker refuses any other. `comment` is the customer's own note from the
// quote page; left undefined, a comment already on the line is kept.
function addQuoteToCart(q, openDrawer, comment) {
  var items = getCart();
  var entry = _quoteEntry(q);
  var existing = items.find(function (i) { return _cartKey(i) === entry.key; });
  _setQuoteLineComment(entry, comment === undefined ? _quoteLineComment(existing) : comment);
  if (existing) Object.assign(existing, entry);
  else items.push(entry);
  _saveCart(items);
  if (!existing && typeof trackGA4 === 'function') {
    var gaCur = ga4Currency();
    var gaItem = ga4Item(entry, gaCur);
    trackGA4('add_to_cart', { currency: gaCur, value: gaItem.price * gaItem.quantity, items: [gaItem] });
  }
  if (openDrawer !== false) openCartDrawer();
}

// The one part of a quote line that is the customer's and not the Worker's, so
// every refresh from the Worker has to carry it over.
function _quoteLineComment(item) {
  return (item && item.meta && item.meta.comment) || '';
}

function _setQuoteLineComment(entry, comment) {
  var text = String(comment || '').trim();
  if (text) entry.meta.comment = text;
  else delete entry.meta.comment;
}

function getQuoteComment(id) {
  return _quoteLineComment(getCart().find(function (i) { return _quoteId(i) === id; }));
}

// Saves a comment as it is typed, for a quote already in the cart. Deliberately
// does not fire sa:cart-change: that repaints the quote page, which would take
// the box out from under the person typing in it.
function saveQuoteComment(id, comment) {
  var items = getCart();
  var item = items.find(function (i) { return _quoteId(i) === id; });
  if (!item || !item.meta) return;
  _setQuoteLineComment(item, comment);
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

function cartHasQuote(id) {
  return getCart().some(function (i) { return _quoteId(i) === id; });
}

// Resolves to { quote } (null when the Worker has no such quote) or
// { failed: true } when it could not be asked.
function fetchQuote(id) {
  if (typeof PAYMENT_API === 'undefined' || !PAYMENT_API) return Promise.resolve({ failed: true });
  return fetch(PAYMENT_API + '/quote?id=' + encodeURIComponent(id))
    .then(function (r) {
      if (r.status === 404) return { quote: null };
      if (!r.ok) return { failed: true };
      return r.json().then(function (d) { return { quote: (d && d.quote) || null }; });
    })
    .catch(function () { return { failed: true }; });
}

// Brings a cart line in line with the quote as it stands now. A quote can be
// edited after it went into the cart, and can stop being payable: paid,
// cancelled or expired. A paid one leaves quietly (it was almost certainly this
// shopper who paid); the others leave a notice saying why the cart changed.
function syncQuoteLine(id, q) {
  var items = getCart();
  var idx = -1;
  for (var i = 0; i < items.length; i++) { if (_quoteId(items[i]) === id) { idx = i; break; } }
  if (idx < 0) return;
  if (q && q.state === 'open') {
    var fresh = _quoteEntry(q);
    _setQuoteLineComment(fresh, _quoteLineComment(items[idx]));
    var merged = Object.assign({}, items[idx], fresh);
    // Saving fires sa:cart-change and repaints the page, so only when it differs.
    if (JSON.stringify(merged) === JSON.stringify(items[idx])) return;
    items[idx] = merged;
    _saveCart(items);
    return;
  }
  items.splice(idx, 1);
  if (!q || q.state !== 'paid') {
    try { localStorage.setItem(QUOTE_NOTICE_KEY, '1'); } catch (e) {}
  }
  _saveCart(items);
}

// Re-reads every quote in the cart from the Worker. Once per page unless
// forced, which the checkout does when the Worker has just refused a quote.
var _quotesRefreshed = false;
function refreshQuoteLines(force) {
  if (_quotesRefreshed && !force) return Promise.resolve();
  _quotesRefreshed = true;
  var ids = getCart().filter(isQuoteItem).map(_quoteId);
  return Promise.all(ids.map(function (id) {
    return fetchQuote(id).then(function (res) {
      if (!res.failed) syncQuoteLine(id, res.quote);
    });
  }));
}

// Root-absolute, in the language of the page showing the cart. A stored page is
// relative to the language root ("candlesticks.html", "products/<id>.html"), and
// a relative href only resolved from pages that sit at that root: from a
// product page in /products/ it pointed into /products/ and 404ed. Lines saved
// by the first menorah product pages carry "he/products/..." and are read the
// same way.
function _cartItemUrl(item) {
  if (isQuoteItem(item)) return '/quote.html?q=' + encodeURIComponent(_quoteId(item));
  var page = item.page || _PAGE_BY_SLUG[item.slug] || _shofarFallbackPage(item.slug);
  if (!page) return null;
  var root = location.pathname.indexOf('/he/') === 0 ? '/he/' : '/';
  return root + page.replace(/^\/?(he\/)?/, '') + '#' + item.slug;
}

// This page, in the form addToCart() stores on an entry: relative to the
// language root, so a product page in /products/ keeps its folder.
function _currentPageFile() {
  return location.pathname.replace(/^\/(he\/)?/, '') || 'index.html';
}

// Cart line click. A plain href only changes the hash when the item lives on the
// page you are already looking at, which reads as "nothing happened" - so on the
// same page we close the drawer and open the product modal instead.
function cartGoToItem(idx, e) {
  var item = getCart()[idx];
  if (!item) return;
  var url = _cartItemUrl(item);
  if (!url) return;
  var page = url.split('#')[0];
  if (page !== location.pathname || typeof PRODUCTS === 'undefined' || typeof openModal !== 'function') {
    return; // let the link navigate; site.js opens the modal from the hash on load
  }
  var pIdx = -1;
  for (var i = 0; i < PRODUCTS.length; i++) { if (PRODUCTS[i].id === item.slug) { pIdx = i; break; } }
  if (pIdx < 0) return;
  if (e) e.preventDefault();
  // At once, so the page is no longer inert when the product window takes focus.
  closeCartDrawer(true);
  var card = document.getElementById(item.slug);
  if (card) card.scrollIntoView({ block: 'center' });
  openModal(pIdx);
}

// Line-item identity: personalised items carry their meta in the key so two
// shofars with different inscriptions stay separate lines.
function _cartKey(item) {
  return item.key || item.slug;
}

// These four candlesticks were sold in one size until they joined the thin glass
// collection. That size, at the same price, is now L. A line saved before then
// names no size, and the payments Worker refuses a sized product without one.
var _WAS_ONE_SIZE = ['black-white-stripes-candlesticks', 'gold-red-stripes-candlesticks',
  'green-dots-candlesticks', 'black-white-dots-candlesticks'];

function _nameOldSize(items) {
  var changed = false;
  items.forEach(function(item) {
    if (!item || _WAS_ONE_SIZE.indexOf(item.slug) < 0 || (item.meta && item.meta.size)) return;
    item.meta = Object.assign({}, item.meta, { size: _sizeText({ label: 'L', range_cm: '22', range_in: '8.7' }) });
    if (item.sku && !/-L$/.test(item.sku)) item.sku += '-L';
    changed = true;
  });
  return changed;
}

function getCart() {
  try {
    var items = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    var updated = false;
    if (Array.isArray(items) && _nameOldSize(items)) localStorage.setItem(CART_KEY, JSON.stringify(items));
    // Reprice saved catalogue lines on every read, including carts saved before
    // the sale and carts reopened after expiry. Never discount private quotes.
    if (Array.isArray(items)) items.forEach(function(item) {
      if (!item || isQuoteItem(item)) return;
      var regular = Number(item.regular_price_ils || item.price_ils);
      if (!isFinite(regular) || regular <= 0) return;
      var exempt = item.meta && Number(item.meta.launch_discount_exempt_ils) || 0;
      var charged = priceParts(regular, exempt, 'ILS', item.slug).sale;
      if (charged !== item.price_ils || (charged === regular && item.regular_price_ils)) {
        item.price_ils = charged;
        if (charged !== regular) item.regular_price_ils = regular;
        else delete item.regular_price_ils;
        updated = true;
      }
    });

    if (updated) {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
      localStorage.setItem(CART_PRICE_UPDATE_NOTICE_KEY, '1');
    }
    return Array.isArray(items) ? items : [];
  }
  catch (e) { return []; }
}

function _saveCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  document.dispatchEvent(new CustomEvent('sa:cart-change', { detail: { cart: items } }));
}

function productSku(product, size) {
  if (!product) return '';
  if (size && size.sku) return size.sku;
  if (size && product.sku && size.label) return product.sku + '-' + String(size.label).toUpperCase();
  return product.sku || product.id || '';
}

function addToCart(slug, name_en, name_he, price_ils, photo, sku, meta, page) {
  var items = getCart();
  // The current product discount is applied here, at the single point every add path funnels
  // through, so the stored price_ils - which drives the cart, checkout total and
  // the amount sent for card repricing - is already the discounted figure. The
  // catalogue price is kept as regular_price_ils only so the cart can strike it
  // through. Rounding (nearest whole shekel on the combined unit) matches the
  // payments Worker exactly, so the server's total check passes.
  var regular = price_ils;
  // A cup-and-plate set already uses the plate's discounted bundle price.
  // Apply the launch offer to the cup only, otherwise the plate receives both
  // its set discount and the launch discount.
  var launchExempt = meta && Number(meta.launch_discount_exempt_ils) || 0;
  var charged = priceParts(regular, launchExempt, 'ILS', slug).sale;
  var discounted = charged !== regular;
  var key = meta ? slug + '::' + [meta.color || '', meta.size || '', meta.tray_id || '', meta.symbol || '', meta.text || '', meta.comment || ''].join('|') : slug;
  // Normally the page an item was added from is also the page it lives on, so
  // _cartItemUrl can link the cart line back to the product. The homepage gold
  // rail breaks that assumption - it sells pieces that live on the gold-plated
  // category pages - so it passes the product's own page explicitly.
  page = page || _currentPageFile();
  var existing = items.find(function (i) { return _cartKey(i) === key; });
  if (existing) {
    existing.qty += 1;
    if (!existing.sku && sku) existing.sku = sku;
  } else {
    var entry = { slug: slug, sku: sku || '', key: key, page: page, name_en: name_en, name_he: name_he || '', price_ils: charged, photo: photo, qty: 1 };
    if (discounted) entry.regular_price_ils = regular;
    if (meta) entry.meta = meta;
    items.push(entry);
  }
  _saveCart(items);
  countFunnel('add_to_cart', [funnelLine(existing || entry, 1)]);
  if (typeof trackGA4 === 'function') {
    // Reported in the currency the shopper is actually being quoted in. GA4
    // converts by the currency code on the event, so tagging a dollar figure
    // ILS would have it converted a second time and land at about a third of
    // the real value.
    var gaCur = ga4Currency();
    var gaItem = ga4Item(existing || entry, gaCur, 1);
    trackGA4('add_to_cart', { currency: gaCur, value: gaItem.price, items: [gaItem] });
  }
  if (typeof a11yAnnounce === 'function') {
    var addedMsg = (typeof T_SITE !== 'undefined' && T_SITE[currentLang] && T_SITE[currentLang].cart_item_added) || 'Item added to cart';
    var itemName = (currentLang === 'he' && name_he) ? name_he : name_en;
    a11yAnnounce(itemName + ': ' + addedMsg);
  }
  openCartDrawer();
}

function removeFromCart(key) {
  if (typeof a11yAnnounce === 'function') {
    var removedMsg = (typeof T_SITE !== 'undefined' && T_SITE[currentLang] && T_SITE[currentLang].cart_item_removed) || 'Item removed from cart';
    a11yAnnounce(removedMsg);
  }
  var items = getCart();
  var gone = items.find(function (i) { return _cartKey(i) === key; });
  _saveCart(items.filter(function (i) { return _cartKey(i) !== key; }));
  if (gone) ga4CartChange('remove_from_cart', gone, gone.qty);
}

function updateCartQty(key, qty) {
  if (qty < 1) { removeFromCart(key); return; }
  var items = getCart();
  var item = items.find(function (i) { return _cartKey(i) === key; });
  // A quote's quantity is part of the offer. It has no +/- controls, and this
  // keeps a stray call from putting a cart into a state the Worker will refuse.
  if (item && !isQuoteItem(item)) {
    var delta = qty - item.qty;
    item.qty = qty;
    _saveCart(items);
    if (delta) ga4CartChange(delta > 0 ? 'add_to_cart' : 'remove_from_cart', item, Math.abs(delta));
    if (delta > 0) countFunnel('add_to_cart', [funnelLine(item, delta)]);
  }
}

// The checkout's "clear cart" button. Not clearCart() itself, which also runs
// after a confirmed payment, when emptying the cart is not the shopper leaving.
function clearCartByShopper() {
  var items = getCart();
  clearCart();
  if (items.length && typeof trackGA4 === 'function') {
    var cur = ga4Currency();
    var gaItems = items.map(function (i) { return ga4Item(i, cur); });
    trackGA4('remove_from_cart', { currency: cur, value: ga4Value(gaItems), items: gaItems });
  }
}

// Index-based wrappers for onclick handlers - avoids embedding user text
// (personalisation keys) inside inline JS strings.
function removeFromCartAt(idx) {
  var item = getCart()[idx];
  if (item) removeFromCart(_cartKey(item));
}

function updateCartQtyAt(idx, qty) {
  var item = getCart()[idx];
  if (item) updateCartQty(_cartKey(item), qty);
}

function clearCart() { _saveCart([]); }

// Notices about changes the shopper did not make themselves. Both the drawer and
// the checkout show whatever is pending through this one function.
function cartPriceUpdateNoticeHtml(isHe) {
  var html = '';
  var dismiss = isHe ? 'הבנתי' : 'OK';
  try {
    if (localStorage.getItem(CART_PRICE_UPDATE_NOTICE_KEY) === '1') {
      html += _cartNoticeHtml(isHe
        ? 'המחירים בעגלה השמורה עודכנו בהתאם למבצעים הנוכחיים.'
        : 'Prices in your saved cart have been updated to reflect current offers.',
        dismiss, 'price', 'dismissCartPriceUpdateNotice()');
    }
    if (localStorage.getItem(QUOTE_NOTICE_KEY) === '1') {
      html += _cartNoticeHtml(isHe
        ? 'הזמנה אישית שהייתה בעגלה כבר אינה זמינה והוסרה. כתבו לנו ב-WhatsApp ונשלח לכם קישור מעודכן.'
        : 'A custom order in your cart is no longer available and was removed. Message us on WhatsApp and we will send you an updated link.',
        dismiss, 'quote', 'dismissQuoteNotice()');
    }
  } catch (e) { return ''; }
  return html;
}

function _cartNoticeHtml(message, dismiss, kind, onclick) {
  return '<div class="cart-price-update-notice" data-notice="' + kind + '" role="status">' +
    '<span>' + escapeHtml(message) + '</span>' +
    '<button type="button" class="cart-price-update-dismiss" onclick="' + onclick + '">' +
      escapeHtml(dismiss) +
    '</button>' +
  '</div>';
}

function _dismissNotice(key, kind) {
  try { localStorage.removeItem(key); } catch (e) {}
  document.querySelectorAll('.cart-price-update-notice[data-notice="' + kind + '"]').forEach(function(el) { el.remove(); });
}

function dismissCartPriceUpdateNotice() { _dismissNotice(CART_PRICE_UPDATE_NOTICE_KEY, 'price'); }
function dismissQuoteNotice() { _dismissNotice(QUOTE_NOTICE_KEY, 'quote'); }

function getCartCount() {
  return getCart().reduce(function (s, i) { return s + i.qty; }, 0);
}

// The currency every GA4 money event is reported in. Must match the value sent
// alongside it: GA4 converts by this code, so a mismatch misreports revenue
// rather than merely mislabelling it.
function ga4Currency() {
  return (typeof activeCurrency === 'function') ? activeCurrency() : 'ILS';
}

// One shape for a cart line in every GA4 event, so a product can be followed
// from view to purchase: the same item_id, name and variant each time, priced
// per unit in the currency the event is tagged with.
function ga4Item(item, cur, qty) {
  var out = {
    item_id: item.sku || item.slug,
    item_name: item.name_en,
    price: cartLineParts(item, cur).sale,
    quantity: qty == null ? item.qty : qty
  };
  var m = item.meta;
  var variant = m ? [m.size, m.color, m.tray].filter(Boolean).join(' / ') : '';
  if (variant) out.item_variant = variant;
  return out;
}

function ga4Items(cur) {
  return getCart().map(function (i) { return ga4Item(i, cur); });
}

function ga4Value(gaItems) {
  return gaItems.reduce(function (s, i) { return s + i.price * i.quantity; }, 0);
}

function ga4CartChange(eventName, item, qty) {
  if (typeof trackGA4 !== 'function') return;
  var cur = ga4Currency();
  var gaItem = ga4Item(item, cur, qty);
  trackGA4(eventName, { currency: cur, value: gaItem.price * qty, items: [gaItem] });
}

// The whole cart at a checkout step, in the currency the shopper is looking at.
function ga4CheckoutStep(eventName, extra) {
  if (typeof trackGA4 !== 'function' || !getCart().length) return;
  var cur = ga4Currency();
  var gaItems = ga4Items(cur);
  var params = { currency: cur, value: ga4Value(gaItems), items: gaItems };
  for (var k in extra) params[k] = extra[k];
  trackGA4(eventName, params);
}

// The cookie-free funnel counter (sherman-payments, src/events.js). GA4 sees
// these four steps only for shoppers who accept cookies; this counts them for
// everyone, which it can do because it sends nothing about the person: no
// cookie, no id, only the cart lines, the page, and whether GA4 saw it too.
// Each line is built from ga4Item, so both report the same SKU, variant and
// price. A local dev host never sends: the payload queues in window.__saFunnel,
// the way GA4 events queue in dataLayer, which is how to test it.
var FUNNEL_STEPS = ['add_to_cart', 'begin_checkout', 'pay_click', 'whatsapp_order'];

function funnelLine(item, qty) {
  var g = ga4Item(item, ga4Currency(), qty);
  return { slug: item.slug, sku: item.sku || '', variant: g.item_variant || '', qty: g.quantity, price: g.price };
}

function countFunnel(step, lines, place) {
  if (FUNNEL_STEPS.indexOf(step) < 0 || !lines.length) return;
  var body = {
    e: step,
    items: lines,
    cur: ga4Currency(),
    lang: (typeof currentLang !== 'undefined' && currentLang) || 'en',
    page: location.pathname,
    ga4: !!window.__ga4Loaded,
    internal: typeof _isInternalVisit === 'function' && _isInternalVisit()
  };
  if (place) body.place = place;
  if ((typeof _isDevHost === 'function' && _isDevHost()) || typeof PAYMENT_API === 'undefined') {
    (window.__saFunnel = window.__saFunnel || []).push(body);
    return;
  }
  // keepalive, so a step that leaves the page (Pay, a WhatsApp order) is still
  // delivered. text/plain keeps it a simple request with no preflight, and the
  // response is never read, so a failure is simply dropped.
  try {
    fetch(PAYMENT_API + '/e', {
      method: 'POST', body: JSON.stringify(body), keepalive: true, credentials: 'omit',
      headers: { 'Content-Type': 'text/plain' }
    }).catch(function () {});
  } catch (e) {}
}

// The whole cart at one of the checkout steps.
function countFunnelCart(step, place) {
  countFunnel(step, getCart().map(function (i) { return funnelLine(i); }), place);
}

// Opening a product. Each category page carries its own openModal(), but all
// of them open the same #productModal and point currentModalIdx into PRODUCTS,
// so this watches the modal rather than patching every copy.
function _openModalIdx() {
  return typeof currentModalIdx === 'undefined' ? null : currentModalIdx;
}

function _ga4ViewItem() {
  var idx = _openModalIdx();
  if (typeof trackGA4 !== 'function' || typeof PRODUCTS === 'undefined' || idx == null) return;
  var p = PRODUCTS[idx];
  if (!p) return;
  var price = p.price_ils || (p.sizes && p.sizes[0] && p.sizes[0].price_ils);
  if (!price) return;
  var cur = ga4Currency();
  var gaItem = ga4Item({
    slug: p.id, sku: productSku(p), name_en: p.name_en, price_ils: price,
    meta: p.color_en ? { color: p.color_en } : null
  }, cur, 1);
  trackGA4('view_item', { currency: cur, value: gaItem.price, items: [gaItem] });
}

function _watchProductModal() {
  var modal = document.getElementById('productModal');
  if (!modal || typeof MutationObserver === 'undefined') return;
  var shown = modal.classList.contains('open') ? _openModalIdx() : null;
  if (shown != null) _ga4ViewItem();
  var watcher = new MutationObserver(function () {
    var now = modal.classList.contains('open') ? _openModalIdx() : null;
    if (now != null && now !== shown) _ga4ViewItem();
    shown = now;
  });
  watcher.observe(modal, { attributes: true, attributeFilter: ['class'] });
  // Switching colour or finish inside an open modal re-points it at another
  // product without touching its class, but every page re-renders the name.
  var name = document.getElementById('modalName');
  if (name) watcher.observe(name, { childList: true, characterData: true, subtree: true });
}

// Line items only - shipping is added on top by getOrderTotal().
function getCartTotal() {
  return getCart().reduce(function (s, i) { return s + i.price_ils * i.qty; }, 0);
}

// Total shekels saved by the launch discount across the cart, for the order
// message. Zero when nothing in the cart carries a struck catalogue price.
function getCartLaunchSavings() {
  return getCart().reduce(function (s, i) {
    return s + (i.regular_price_ils ? (i.regular_price_ils - i.price_ils) * i.qty : 0);
  }, 0);
}

// Names the sale behind the order message's saving line. Menorah lines carry the
// Hanukkah 20%; any other discounted line can only be the ShoppingIL 10%.
function _waSaleLabel(items, he) {
  var sale = items.filter(function (i) { return i.regular_price_ils; });
  var menorah = sale.some(function (i) { return isHanukkahMenorah(i.slug); });
  var other = sale.some(function (i) { return !isHanukkahMenorah(i.slug); });
  if (menorah && other) return he ? 'הנחות ShoppingIL 10% וחנוכה 20% הוחלו' : 'ShoppingIL 10% and Hanukkah 20% discounts applied';
  if (other) return he ? 'הנחת ShoppingIL 10% הוחלה' : 'ShoppingIL 10% discount applied';
  return he ? 'הנחת חנוכה 20% הוחלה' : 'Hanukkah 20% discount applied';
}

// The same saving in whichever currency is being displayed. Computed inside that
// currency rather than converted, so "you saved $28" is the difference between
// two figures the shopper actually saw.
function getCartLaunchSavingsIn(cur) {
  if (cur === 'ILS') return getCartLaunchSavings();
  return getCart().reduce(function (s, i) {
    if (!i.regular_price_ils) return s;
    var p = cartLineParts(i, cur);
    return s + (p.reg - p.sale) * i.qty;
  }, 0);
}

// ── SHIPPING ───────────────────────────────────────────────────
// Never waived, and each rate is authoritative in the currency it is quoted in:
// ₪35 inside Israel, $45 everywhere else.
//
// Israel carries a fixed dollar figure as well, for the shopper who reads the
// site in dollars and has the order sent to an Israeli address: they are quoted
// and charged in dollars like any other dollar reader. It is a price of its own
// rather than ₪35 at the day's rate, because a converted figure gets rounded by
// whoever converts it - this page made it $11 where the payments Worker made it
// $11.03, and those three cents turned away the first Pay press of every such
// order. Mirrors SHIPPING in the Worker's src/pricing.js - if one changes, both do.
var SHIP_KEY = 'sa_ship';
var SHIPPING = { IL: { ils: 35, usd: 11 }, INTL: { usd: 45 } };

function getShipZone() {
  try {
    var v = localStorage.getItem(SHIP_KEY);
    if (v === 'IL' || v === 'INTL') return v;
  } catch (e) {}
  return null;
}

function setShipZone(zone) {
  if (zone !== 'IL' && zone !== 'INTL') return;
  try { localStorage.setItem(SHIP_KEY, zone); } catch (e) {}
  document.dispatchEvent(new CustomEvent('sa:shipping-change', { detail: { zone: zone } }));
}

// ── COLLECTION FROM THE GALLERY ────────────────────────────────
// Collecting an order is a different way of receiving it, not a third
// destination. A collected order is an Israeli order that is simply never
// posted, so the zone stays IL and everything that reads the zone - the country
// field, the VAT wording, the currency the card is charged in - goes on working
// without needing to know this exists.
var DELIVERY_KEY = 'sa_delivery';

function getDeliveryMethod() {
  try {
    if (localStorage.getItem(DELIVERY_KEY) === 'pickup') return 'pickup';
  } catch (e) {}
  return 'ship';
}

function isPickup() { return getDeliveryMethod() === 'pickup'; }

function setDeliveryMethod(method) {
  var value = method === 'pickup' ? 'pickup' : 'ship';
  try { localStorage.setItem(DELIVERY_KEY, value); } catch (e) {}
  // Written straight to the key rather than through setShipZone(), which would
  // fire a second change event for a zone nobody chose. Forced here rather than
  // left to the caller so the stored zone cannot drift from the stored method.
  if (value === 'pickup') { try { localStorage.setItem(SHIP_KEY, 'IL'); } catch (e) {} }
  document.dispatchEvent(new CustomEvent('sa:shipping-change', {
    detail: { zone: effectiveShipZone(), delivery: value }
  }));
}

// Zone applied before the shopper picks one. Hebrew readers are overwhelmingly
// domestic, English readers are not. Only ever a pre-selection - the picker on
// checkout.html always shows which zone is currently charged.
function effectiveShipZone() {
  var stored = getShipZone();
  if (stored) return stored;
  var inferred = (typeof currentLang !== 'undefined' && currentLang === 'he') ? 'IL' : 'INTL';
  // Persist the initial inference. Otherwise switching language after returning
  // from payment silently changes an Israeli basket to international shipping.
  try { localStorage.setItem(SHIP_KEY, inferred); } catch (e) {}
  return inferred;
}

// Shipping in ILS. International is quoted in USD, so it converts at the COST
// rate - the one that leans the shop's way when turning a dollar cost into
// shekels - because that is the rate the payments Worker rebuilds the order
// with. Using the quote rate here instead put ₪135 on the page against the
// Worker's ₪140 and made the totals check reject every international card order
// on its first attempt.
function _shipCostRate() {
  if (typeof usdCostRate === 'number' && usdCostRate) return usdCostRate;
  return 3.06 * 1.02;
}

function getShippingIls() {
  if (isPickup()) return 0;
  if (effectiveShipZone() === 'IL') return SHIPPING.IL.ils;
  return Math.round(SHIPPING.INTL.usd * _shipCostRate());
}

// Shipping in whichever currency is being displayed. Israel has a fixed figure
// in each currency, so nothing is converted and the day's rate cannot move it.
// International is quoted in dollars and costed in shekels at the cost rate.
// The pinned $5 catalogue rounding is deliberately NOT used anywhere here: it
// would turn ₪35 of Israeli shipping into "$15", which nobody is charging.
function getShippingIn(cur) {
  // Nothing shipped is nothing to charge, and zero is zero in both currencies.
  if (isPickup()) return 0;
  var zone = effectiveShipZone();
  if (zone === 'IL') return cur === 'ILS' ? SHIPPING.IL.ils : SHIPPING.IL.usd;
  return cur === 'USD' ? SHIPPING.INTL.usd : getShippingIls();
}

// Israel's postage as this shopper is charged it: "$11" to a dollar reader,
// "₪35" to everybody else.
function israelShippingLabel() {
  var usd = typeof activeCurrency === 'function' && activeCurrency() === 'USD';
  return usd ? '$' + SHIPPING.IL.usd : '₪' + SHIPPING.IL.ils;
}

// The figure as the owner quotes it - "₪35" (or "$11" in dollars) for Israel,
// "$45" abroad, and "₪0" for an order nobody is posting. Deliberately a zero
// rather than the word "free": shipping is never waived here, and a collected
// order is not shipping at all. (Writing that claim out in full, even in a
// comment, is what _guards.py looks for.)
function getShippingLabel() {
  if (isPickup()) return '₪0';
  return effectiveShipZone() === 'IL' ? israelShippingLabel() : '$' + SHIPPING.INTL.usd;
}

function getOrderTotal() { return getCartTotal() + getShippingIls(); }

// ── CART MONEY ─────────────────────────────────────────────────
// The catalogue and charged figures for one cart line, in one currency.
//
// Derived from the line's REGULAR shekel price rather than stored, so a cart
// that predates the USD price list still prices correctly, and so the dollar
// figure is a real entry from the dollar list instead of a rounding of an
// already-rounded shekel discount. Converting the discounted shekel price
// directly would land a dollar or two away from the list price for the same
// item on the shop page, which is the kind of gap shoppers notice and email
// about.
function cartLineParts(item, cur) {
  if (isQuoteItem(item)) {
    // Agreed by hand, in dollars too when the quote names a dollar price, and
    // never discounted - the Worker prices it exactly this way.
    var agreed = cur === 'USD'
      ? (Number(item.price_usd) || usdFromIls(item.price_ils))
      : Number(item.price_ils);
    return { reg: agreed, sale: agreed };
  }
  var exempt = (item.meta && Number(item.meta.launch_discount_exempt_ils)) || 0;
  var regularIls = item.regular_price_ils || item.price_ils;
  return priceParts(regularIls, exempt, cur, item.slug);
}

function getCartTotalIn(cur) {
  if (cur === 'ILS') return getCartTotal();
  return getCart().reduce(function (s, i) {
    return s + cartLineParts(i, 'USD').sale * i.qty;
  }, 0);
}

function getOrderTotalIn(cur) {
  return getCartTotalIn(cur) + getShippingIn(cur);
}

// One cart line's price, in the active currency with the other one trailing.
// Shared by the drawer and the checkout table, which used to carry two copies of
// this and could drift apart.
function cartLinePriceHtml(item) {
  var cur = (typeof activeCurrency === 'function') ? activeCurrency() : 'ILS';
  var oth = cur === 'ILS' ? 'USD' : 'ILS';
  var m = cartLineParts(item, cur);
  var a = cartLineParts(item, oth);
  var q = item.qty;
  var alt = ' <span class="cart-price-alt">' + money(a.sale * q, oth) + '</span>';
  if (!item.regular_price_ils) return money(m.sale * q, cur) + alt;
  return '<span class="was-price">' + money(m.reg * q, cur) + '</span> ' +
         '<span class="now-price">' + money(m.sale * q, cur) + '</span>' + alt;
}

// The order total, leading in the active currency. Shipping is left out of the
// trailing figure's derivation on purpose - each currency's total is the sum of
// its own parts, exactly as the payments Worker computes them, rather than one
// total converted into the other.
function orderTotalHtml() {
  var cur = (typeof activeCurrency === 'function') ? activeCurrency() : 'ILS';
  var oth = cur === 'ILS' ? 'USD' : 'ILS';
  return money(getOrderTotalIn(cur), cur) +
         ' <span class="cart-price-alt">' + money(getOrderTotalIn(oth), oth) + '</span>';
}

// ── SHIPPING ADDRESS ───────────────────────────────────────────
// Optional for WhatsApp orders - the owner can still settle details in chat -
// and required once card payment lands. Inputs are found by their data-ship
// attribute so the payment step can enforce a required subset without a second
// source of truth for what the fields are.
// Field names mirror the HYP Pay customer parameters that prefill its hosted
// page (ClientName, ClientLName, street, city, email, cell) so the shopper is
// never asked for the same detail twice. `zip` has no HYP equivalent - it is
// kept because a parcel cannot be posted without one. `state` has none either,
// and unlike the rest it stays optional even for a card payment: an Israeli
// address does not have one, and most of the world's addresses do not either.
var ADDR_KEY = 'sa_ship_addr';
var ADDR_FIELDS = ['fname', 'lname', 'email', 'phone', 'street', 'city', 'state', 'zip', 'country'];

function getShippingAddress() {
  var stored = {};
  try { stored = JSON.parse(localStorage.getItem(ADDR_KEY)) || {}; } catch (e) { stored = {}; }
  // Live inputs win: someone who types an address and clicks straight through to
  // WhatsApp has not fired a change event yet, and that address still has to
  // reach the order.
  ADDR_FIELDS.forEach(function (f) {
    var el = document.querySelector('[data-ship="' + f + '"]');
    if (el && el.value && el.value.trim()) stored[f] = el.value.trim();
  });
  return stored;
}

function saveShippingAddress() {
  var addr = getShippingAddress();
  try { localStorage.setItem(ADDR_KEY, JSON.stringify(addr)); } catch (e) {}
  return addr;
}

// The address is kept only until the order it was typed for has gone: a
// browser is no place to hold a name, phone and street for longer than that
// (privacy.html says so). Called once a card payment succeeds and once a
// WhatsApp order is sent. sa_ship, the chosen destination, stays.
function forgetShippingAddress() {
  try { localStorage.removeItem(ADDR_KEY); } catch (e) {}
}

// Duck-typed hook that site.js already calls on language, currency and
// exchange-rate changes. Shipping is the one figure that moves with all three.
function renderShipping() {
  if (typeof renderCartDrawer === 'function') renderCartDrawer();
  if (typeof renderCheckout === 'function') renderCheckout();
}

// Human-readable label for a size variant, e.g. "L · 90-99 cm / 35-39″".
function _sizeText(sz) {
  return sz.label + ' · ' + sz.range_cm + ' cm / ' + sz.range_in + '″';
}

// ── PAGE-LEVEL HELPERS (use PRODUCTS + currentModalIdx from category pages) ─
function cartAddFromProduct(idx) {
  if (typeof PRODUCTS === 'undefined') return;
  var p = PRODUCTS[idx];
  if (!p) return;
  // Personalised or sized products need their options picked first - open the modal instead.
  if ((p.personalisable || (p.sizes && p.sizes.length)) && typeof openModal === 'function') { openModal(idx); return; }
  addToCart(p.id, p.name_en, p.name_he || '', p.price_ils, p.photos[0], productSku(p));
}

function cartAddFromModal() {
  if (typeof PRODUCTS === 'undefined' || typeof currentModalIdx === 'undefined' || currentModalIdx == null) return;
  var p = PRODUCTS[currentModalIdx];
  if (!p) return;
  var meta = null;
  var price = p.price_ils;
  var sku = productSku(p);
  if (p.sizes && p.sizes.length) {
    var sizeEl = document.getElementById('modalSize');
    var sizeChoice = document.querySelector('input[name="modalSizeOption"]:checked');
    var si = sizeChoice ? parseInt(sizeChoice.value, 10) : (sizeEl ? parseInt(sizeEl.value, 10) : NaN);
    if (isNaN(si) || si < 0 || si >= p.sizes.length) {
      var sizeError = document.getElementById('modalSizeError');
      if (sizeError) sizeError.classList.add('visible');
      var firstSize = document.querySelector('input[name="modalSizeOption"]') || sizeEl;
      if (firstSize) firstSize.focus();
      return;
    }
    var sz = p.sizes[si];
    price = sz.price_ils;
    sku = productSku(p, sz);
    meta = { size: _sizeText(sz) };
  }
  if (p.color_en) {
    meta = meta || {};
    meta.color = p.color_en;
    meta.color_he = p.color_he || p.color_en;
  }
  var photo = p.photos[0];
  var tray = (typeof getCurrentTrayAddon === 'function') ? getCurrentTrayAddon() : null;
  if (tray) {
    price += tray.bundle_price_ils;
    photo = tray.set_photo || photo;
    meta = meta || {};
    meta.tray_id = tray.id;
    meta.tray_sku = tray.sku || '';
    meta.tray_kind = tray.kind || 'tray';
    meta.tray = tray.name_en;
    meta.tray_he = tray.name_he || tray.name_en;
    meta.tray_measurements = tray.measurements;
    meta.tray_price_ils = tray.bundle_price_ils;
    meta.tray_regular_price_ils = tray.regular_price_ils;
    meta.bundle_savings_ils = tray.regular_price_ils - tray.bundle_price_ils;
    meta.launch_discount_exempt_ils = tray.bundle_price_ils;
  }
  if (p.personalisable) {
    var symbolEl = document.getElementById('modalSymbol');
    if (symbolEl) {
      var symbol = symbolEl.value;
      if (!symbol) {
        var hint = document.getElementById('modalCustomHint');
        if (hint) hint.style.display = 'block';
        symbolEl.focus();
        return;
      }
      var textEl = document.getElementById('modalText');
      meta = meta || {};
      meta.symbol = symbol;
      meta.symbol_he = _SYMBOL_HE[symbol] || symbol;
      meta.text = textEl ? textEl.value.trim() : '';
    } else {
      // Text-only personalisation (a name or phrase, no symbol picker): required.
      var textOnlyEl = document.getElementById('modalText');
      if (textOnlyEl) {
        var textOnly = textOnlyEl.value.trim();
        if (!textOnly) {
          var textHint = document.getElementById('modalCustomHint');
          if (textHint) textHint.style.display = 'block';
          textOnlyEl.focus();
          return;
        }
        meta = meta || {};
        meta.text = textOnly;
      }
    }
  }
  // The comment box is not personalisation-only - ram's-horn shofars carry one
  // for the silver-plating preference, and that has to reach the order too.
  var commentEl = document.getElementById('modalComment');
  if (commentEl && commentEl.value.trim()) {
    meta = meta || {};
    meta.comment = commentEl.value.trim();
  }
  addToCart(p.id, p.name_en, p.name_he || '', price, photo, sku, meta);
  if (typeof closeModal === 'function') closeModal();
}

// ── NAV BADGE ──────────────────────────────────────────────────
function updateCartBadge() {
  var n = getCartCount();
  var badge = document.getElementById('cart-count');
  if (!badge) return;
  badge.textContent = n;
  badge.style.display = n > 0 ? 'flex' : 'none';
}

// ── WA CHECKOUT LINK ───────────────────────────────────────────
// Money in the order message is quotePair's job - see js/site.js. This wrapper
// stays because the totals below read better through it and because it keeps
// working if site.js has not landed yet.
function _waPair(amountIn) {
  if (typeof quotePair === 'function') return quotePair(amountIn);
  return money(amountIn('ILS'), 'ILS');
}

function _waLine(item) {
  return _waPair(function (c) { return cartLineParts(item, c).sale * item.qty; });
}

// The add-on's figures for this line, in both currencies. The base is the line
// total less the add-on, the same split the drawer and the picker use, so the
// message cannot quote an add-on that fails to add up to the total under it.
function _waAddon(item, pick) {
  var m = item.meta || {};
  var setIls  = Number(item.regular_price_ils || item.price_ils) || 0;
  var baseIls = Math.max(0, setIls - (Number(m.tray_price_ils) || 0));
  return _waPair(function (c) {
    return addonParts(m.tray_regular_price_ils || m.tray_price_ils,
                      m.tray_price_ils, baseIls, c).amounts[pick];
  });
}

function buildCheckoutWaLink() {
  var items = getCart();
  var l = (typeof currentLang !== 'undefined') ? currentLang : 'en';
  if (items.length === 0) return 'https://wa.me/' + WA_NUMBER;
  var lines;
  var zone = effectiveShipZone();
  var pickup = isPickup();
  // Address is optional here - whatever the shopper filled in rides along, and
  // anything missing stays a question for the chat, exactly as before. A
  // collected order sends contact details only: there is no parcel, and a
  // street address in the message would read as somewhere to post it to.
  var addr = getShippingAddress();
  var addrLabels = l === 'he'
    ? { fname: 'שם פרטי', lname: 'שם משפחה', email: 'אימייל', phone: 'טלפון', street: 'רחוב', city: 'עיר', state: 'מחוז', zip: 'מיקוד', country: 'מדינה' }
    : { fname: 'First name', lname: 'Last name', email: 'Email', phone: 'Phone', street: 'Street', city: 'City', state: 'State / Province', zip: 'ZIP / Postal code', country: 'Country' };
  var PICKUP_FIELDS = ['fname', 'lname', 'email', 'phone'];
  var addrLines = (pickup ? PICKUP_FIELDS : ADDR_FIELDS).filter(function (f) { return addr[f]; })
    .map(function (f) { return '   ' + addrLabels[f] + ': ' + addr[f]; });
  // A WhatsApp order never reaches the Worker, so a link from the share page is
  // named in the message itself; the studio then ticks it when logging the sale.
  var sharedLink = typeof saSharedVisitForOrder === 'function' && saSharedVisitForOrder();
  if (l === 'he') {
    lines = ['שלום! אני רוצה להזמין:'];
    items.forEach(function (item) {
      var name = item.name_he || item.name_en;
      lines.push('• ' + name + ' × ' + item.qty + ' (' + _waLine(item) + ')');
      if (item.sku) lines.push('   SKU: ' + item.sku);
      if (item.meta) {
        if (item.meta.color)   lines.push('   צבע: ' + (item.meta.color_he || item.meta.color));
        if (item.meta.size)    lines.push('   מידה: ' + item.meta.size);
        if (item.meta.tray)    lines.push('   ' + (item.meta.tray_kind === 'plate' ? 'תחתית תואמת: ' : 'מגש תואם: ') + (item.meta.tray_he || item.meta.tray) + ' (' + _waAddon(item, 'bundle') + ')' + (item.meta.tray_sku ? ' · SKU: ' + item.meta.tray_sku : ''));
        if (item.meta.bundle_savings_ils) lines.push('   חיסכון בסט: ' + _waAddon(item, 'saving'));
        if (item.meta.symbol)  lines.push('   סמל: ' + (item.meta.symbol_he || item.meta.symbol));
        if (item.meta.text)    lines.push('   כיתוב: ' + item.meta.text);
        if (item.meta.comment) lines.push('   הערות: ' + item.meta.comment);
        _quoteSpec(item, true).forEach(function (s) { lines.push('   - ' + s); });
      }
    });
    lines.push('');
    var heSaved = getCartLaunchSavings();
    if (heSaved > 0) lines.push(_waSaleLabel(items, true) + ' (-₪' + heSaved.toLocaleString('en-IL') + ')');
    lines.push('סכום ביניים: ' + _waPair(getCartTotalIn));
    lines.push(pickup
      ? 'איסוף עצמי מהגלריה (קרני שומרון): ' + getShippingLabel()
      : 'משלוח (' + (zone === 'IL' ? 'ישראל' : 'בינלאומי') + '): ' + getShippingLabel());
    lines.push('סה"כ: ' + _waPair(getOrderTotalIn));
    if (addrLines.length) {
      lines.push('');
      lines.push(pickup ? 'פרטים ליצירת קשר (איסוף עצמי):' : 'כתובת למשלוח:');
      addrLines.forEach(function (a) { lines.push(a); });
    }
    lines.push('');
    if (sharedLink) lines.push('הגעתי דרך קישור ששלחו לי.');
    lines.push('מה השלב הבא?');
  } else {
    lines = ["Hi! I'd like to order:"];
    items.forEach(function (item) {
      lines.push('• ' + item.name_en + ' × ' + item.qty + ' (' + _waLine(item) + ')');
      if (item.sku) lines.push('   SKU: ' + item.sku);
      if (item.meta) {
        if (item.meta.color)   lines.push('   Color: ' + item.meta.color);
        if (item.meta.size)    lines.push('   Size: ' + item.meta.size);
        if (item.meta.tray)    lines.push('   ' + (item.meta.tray_kind === 'plate' ? 'Matching plate: ' : 'Matching tray: ') + item.meta.tray + ' (' + _waAddon(item, 'bundle') + ')' + (item.meta.tray_sku ? ' · SKU: ' + item.meta.tray_sku : ''));
        if (item.meta.bundle_savings_ils) lines.push('   Set savings: ' + _waAddon(item, 'saving'));
        if (item.meta.symbol)  lines.push('   Symbol: ' + item.meta.symbol);
        if (item.meta.text)    lines.push('   Inscription: ' + item.meta.text);
        if (item.meta.comment) lines.push('   Comment: ' + item.meta.comment);
        _quoteSpec(item, false).forEach(function (s) { lines.push('   - ' + s); });
      }
    });
    lines.push('');
    var enCur = (typeof activeCurrency === 'function') ? activeCurrency() : 'ILS';
    var enSaved = getCartLaunchSavingsIn(enCur);
    if (enSaved > 0) lines.push(_waSaleLabel(items, false) + ' (-' + money(enSaved, enCur) + ')');
    lines.push('Subtotal: ' + _waPair(getCartTotalIn));
    lines.push(pickup
      ? 'Pickup at the gallery (Karnei Shomron): ' + getShippingLabel()
      : 'Shipping (' + (zone === 'IL' ? 'Israel' : 'International') + '): ' + getShippingLabel());
    lines.push('Total: ' + _waPair(getOrderTotalIn));
    if (addrLines.length) {
      lines.push('');
      lines.push(pickup ? 'Contact details (collecting in person):' : 'Shipping address:');
      addrLines.forEach(function (a) { lines.push(a); });
    }
    lines.push('');
    if (sharedLink) lines.push('I came through a link I was sent.');
    lines.push("What's the next step?");
  }
  return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
}

// A quote's agreed details, in the shopper's language where it was written in it.
function _quoteSpec(item, isHe) {
  if (!isQuoteItem(item)) return [];
  var m = item.meta || {};
  var spec = (isHe && m.spec_he && m.spec_he.length) ? m.spec_he : m.spec;
  return Array.isArray(spec) ? spec : [];
}

// ── CART DRAWER RENDER ─────────────────────────────────────────
// Personalisation lines (symbol / inscription / comment) shown under the item name.
function _cartMetaHtml(item, isHe) {
  var rows = [];
  if (isQuoteItem(item)) rows.push(isHe ? 'הזמנה אישית' : 'Custom order');
  if (item.sku) rows.push('SKU: ' + escapeHtml(item.sku));
  var m = item.meta || {};
  if (m.color)   rows.push((isHe ? 'צבע: ' : 'Color: ') + escapeHtml(isHe ? (m.color_he || m.color) : m.color));
  if (m.size)    rows.push((isHe ? 'מידה: ' : 'Size: ') + escapeHtml(m.size));
  if (m.tray) {
    var trayName = isHe ? (m.tray_he || m.tray) : m.tray;
    var addonLabel = m.tray_kind === 'plate'
      ? (isHe ? 'תחתית תואמת: ' : 'Matching plate: ')
      : (isHe ? 'מגש תואם: ' : 'Matching tray: ');
    // Converted, not printed off the shekel catalogue: the line price beside it
    // is in the shopper's currency, so a bare shekel figure here read as the
    // plate costing 301 dollars. The base is the line total less the add-on,
    // matching what cartLineParts prices the line at, so the add-on's share and
    // the line agree.
    var setIls  = Number(item.regular_price_ils || item.price_ils) || 0;
    var baseIls = Math.max(0, setIls - (Number(m.tray_price_ils) || 0));
    var addonMoney = addonParts(m.tray_regular_price_ils || m.tray_price_ils, m.tray_price_ils, baseIls);
    rows.push(addonLabel + escapeHtml(trayName) + ' · ' + addonMoney.bundle + (m.tray_sku ? ' · SKU: ' + escapeHtml(m.tray_sku) : ''));
    if (m.bundle_savings_ils) rows.push((isHe ? 'חיסכון בסט: ' : 'Set savings: ') + addonMoney.saving);
  }
  if (m.symbol)  rows.push((isHe ? 'סמל: ' : 'Symbol: ') + escapeHtml(isHe ? (m.symbol_he || m.symbol) : m.symbol));
  if (m.text)    rows.push((isHe ? 'כיתוב: ' : 'Inscription: ') + escapeHtml(m.text));
  if (m.comment) rows.push((isHe ? 'הערות: ' : 'Comment: ') + escapeHtml(m.comment));
  _quoteSpec(item, isHe).forEach(function (s) { rows.push('• ' + escapeHtml(s)); });
  if (!rows.length) return '';
  return '<div class="cart-item-meta">' + rows.join('<br>') + '</div>';
}

function renderCartDrawer() {
  var items = getCart();
  var l = (typeof currentLang !== 'undefined') ? currentLang : 'en';
  var isHe = l === 'he';
  var cur = (typeof activeCurrency === 'function') ? activeCurrency() : 'ILS';

  var countEl  = document.getElementById('cart-item-count');
  var listEl   = document.getElementById('cart-items-list');
  var footerEl = document.getElementById('cart-drawer-footer');

  if (countEl) countEl.textContent = getCartCount();
  if (!listEl) return;

  if (items.length === 0) {
    listEl.innerHTML = cartPriceUpdateNoticeHtml(isHe) +
      '<p class="cart-empty">' + (isHe ? 'עגלת הקניות ריקה' : 'Your cart is empty') + '</p>';
    if (footerEl) footerEl.style.display = 'none';
    return;
  }
  if (footerEl) footerEl.style.display = '';

  listEl.innerHTML = cartPriceUpdateNoticeHtml(isHe) + items.map(function (item, idx) {
    var name  = (isHe && item.name_he) ? item.name_he : item.name_en;
    var thumb = CDN + '/w_144,h_144,c_pad,b_auto,q_auto,f_auto/' + item.photo + '.jpg';
    var priceStr = cartLinePriceHtml(item);
    var slug = escapeAttr(item.slug);
    var url = _cartItemUrl(item);
    var thumbImg = `<img class="cart-item-thumb" src="${escapeAttr(thumb)}" alt="${escapeAttr(name)}" loading="lazy" />`;
    var nameHtml = escapeHtml(name);
    var open = `onclick="cartGoToItem(${idx},event)"`;
    return `<div class="cart-item" data-slug="${slug}">
  ${url ? `<a class="cart-item-link" href="${escapeAttr(url)}" ${open} aria-label="${escapeAttr(name)}">${thumbImg}</a>` : thumbImg}
  <div class="cart-item-info">
    <div class="cart-item-name">${url ? `<a class="cart-item-link" href="${escapeAttr(url)}" ${open}>${nameHtml}</a>` : nameHtml}</div>
    ${_cartMetaHtml(item, isHe)}
    <div class="cart-item-price">${priceStr}</div>
    <div class="cart-item-controls">
      ${isQuoteItem(item)
        ? `<span class="cart-qty-val">${isHe ? 'כמות' : 'Qty'} ${item.qty}</span>`
        : `<button class="cart-qty-btn" onclick="updateCartQtyAt(${idx},${item.qty - 1})" aria-label="Decrease">−</button>
      <span class="cart-qty-val">${item.qty}</span>
      <button class="cart-qty-btn" onclick="updateCartQtyAt(${idx},${item.qty + 1})" aria-label="Increase">+</button>`}
      <button class="cart-remove-btn" onclick="removeFromCartAt(${idx})" aria-label="Remove">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  </div>
</div>`;
  }).join('');

  var totalEl = document.getElementById('cart-total-price');
  if (totalEl) totalEl.innerHTML = orderTotalHtml();

  var subEl = document.getElementById('cart-subtotal-price');
  if (subEl) subEl.textContent = money(getCartTotalIn(cur), cur);

  var shipEl = document.getElementById('cart-shipping-price');
  if (shipEl) shipEl.textContent = getShippingLabel();

  // Name the zone in the label so the shipping figure is never ambiguous about
  // which destination it is quoting. A collected order names the gallery instead:
  // a bare "₪0" against the word "shipping" reads as free delivery.
  var shipLabelEl = document.getElementById('cart-shipping-label');
  if (shipLabelEl) {
    if (isPickup()) {
      shipLabelEl.textContent = isHe ? 'איסוף עצמי · קרני שומרון' : 'Pickup · Karnei Shomron';
    } else {
      var zoneName = effectiveShipZone() === 'IL'
        ? (isHe ? 'ישראל' : 'Israel')
        : (isHe ? 'בינלאומי' : 'International');
      shipLabelEl.textContent = (isHe ? 'משלוח' : 'Shipping') + ' · ' + zoneName;
    }
  }

  var waBtn = document.getElementById('cart-wa-checkout');
  if (waBtn) waBtn.href = buildCheckoutWaLink();
}

// ── OPEN / CLOSE ────────────────────────────────────────────────
// The drawer is a modal <dialog>; the shared open and close helpers in
// js/site.js handle Escape, the click outside, focus and the slide-out.
function openCartDrawer() {
  renderCartDrawer();
  saOpenDialog(document.getElementById('cart-drawer'));
  ga4CheckoutStep('view_cart');
}

// An order sent as a WhatsApp message rather than paid by card. It never
// passes through the card checkout, so it is reported as its own payment type
// instead of a begin_checkout, and as the WhatsApp click Google Ads counts.
function ga4WhatsAppOrder(where) {
  // The WhatsApp order buttons (shown only while card payment is switched off)
  // call this after their link, address included, has been built, so the
  // message still carries it.
  forgetShippingAddress();
  countFunnelCart('whatsapp_order', where);
  ga4CheckoutStep('add_payment_info', { payment_type: 'whatsapp' });
  if (typeof trackGA4 === 'function') trackGA4('whatsapp_click', { location: where });
}

// `instant` skips the slide-out, for when another window opens straight after.
function closeCartDrawer(instant) {
  saCloseDialog(document.getElementById('cart-drawer'), instant === true);
}

// ── DOM INJECTION ───────────────────────────────────────────────
var _WA_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
var _CART_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>';
var _LOCK_SVG_SM = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10.5" width="16" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/></svg>';

function _injectCartDrawer() {
  if (document.getElementById('cart-drawer')) return;

  var drawer = document.createElement('dialog');
  drawer.id = 'cart-drawer';
  drawer.className = 'cart-drawer';
  // Named by its visible title, so the Hebrew pages announce it in Hebrew.
  drawer.setAttribute('aria-labelledby', 'cart-drawer-name');
  saPrepareDialog(drawer);
  drawer.innerHTML =
    '<div class="cart-drawer-header">' +
      '<h2 class="cart-drawer-title">' + _CART_SVG +
        '<span id="cart-drawer-name" data-t="cart_title">Cart</span>' +
        '<span id="cart-item-count" class="cart-header-count">0</span>' +
      '</h2>' +
      '<button type="button" class="cart-close-btn" onclick="closeCartDrawer()" aria-label="Close cart">×</button>' +
    '</div>' +
    // Behind a modal dialog the page's own live region is unreadable, so
    // "added" and "removed" are announced from in here (a11yAnnounce).
    '<div class="sr-only" aria-live="polite" aria-atomic="true" data-announce></div>' +
    '<div id="cart-items-list" class="cart-items-list" tabindex="0"></div>' +
    '<div id="cart-drawer-footer" class="cart-drawer-footer" style="display:none">' +
      '<div class="cart-sub-row">' +
        '<span data-t="cart_subtotal">Subtotal</span>' +
        '<span id="cart-subtotal-price">₪0</span>' +
      '</div>' +
      '<div class="cart-sub-row">' +
        '<span id="cart-shipping-label">Shipping</span>' +
        '<span id="cart-shipping-price">₪0</span>' +
      '</div>' +
      '<div class="cart-total-row">' +
        '<span data-t="cart_total">Total</span>' +
        '<span id="cart-total-price" class="cart-total-price">₪0</span>' +
      '</div>' +
      // Paying by card needs a delivery address, which only the checkout page
      // asks for, so this leads there rather than trying to start a payment
      // from the drawer.
      //
      // Card is the only way to check out. WhatsApp stays on the site for
      // custom orders and questions (the floating chat button), but it is not a
      // second checkout. The WhatsApp order button comes back only if card
      // payment is switched off, so the cart is never left with no way to order.
      ((typeof PAYMENTS_ENABLED !== 'undefined' && PAYMENTS_ENABLED)
        // Root-relative on purpose. This drawer is injected on /he/ pages too,
        // and there is no /he/checkout.html - a relative link sends every
        // Hebrew shopper to a 404. The checkout page reads the stored language
        // and renders itself in Hebrew, so one page serves both.
        ? '<a href="/checkout.html" class="cart-pay-btn" onclick="closeCartDrawer()">' +
            _LOCK_SVG_SM + '<span data-t="cart_pay">Pay by card</span>' +
          '</a>'
        : '<a id="cart-wa-checkout" href="#" target="_blank" rel="noopener noreferrer" class="cart-checkout-btn"' +
             ' onclick="ga4WhatsAppOrder(\'cart_drawer\')">' +
            _WA_SVG + '<span data-t="cart_checkout">Order on WhatsApp</span>' +
          '</a>' +
          '<a href="/checkout.html" class="cart-view-full-btn" onclick="closeCartDrawer()" data-t="cart_review">Review order →</a>') +
    '</div>';
  document.body.appendChild(drawer);
}

function _injectCartBtn() {
  if (document.getElementById('cart-icon-btn')) return;
  var nav = document.querySelector('nav');
  if (!nav) return;
  var hamburger = document.getElementById('hamburger');
  var cartBtn = document.createElement('button');
  cartBtn.id = 'cart-icon-btn';
  cartBtn.className = 'cart-icon-btn';
  cartBtn.setAttribute('aria-label', 'Open shopping cart');
  cartBtn.onclick = openCartDrawer;
  cartBtn.innerHTML =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>' +
    '<span id="cart-count" class="cart-count" aria-live="polite" style="display:none">0</span>';
  if (hamburger) { nav.insertBefore(cartBtn, hamburger); } else { nav.appendChild(cartBtn); }
}

function _injectModalCartBtn() {
  var ctaStack = document.querySelector('.modal-cta-stack');
  if (!ctaStack || document.getElementById('modalAddCartCta')) return;
  var btn = document.createElement('button');
  btn.id = 'modalAddCartCta';
  btn.className = 'modal-cta cart-cta';
  btn.onclick = cartAddFromModal;
  btn.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>' +
    '<span data-t="add_cart">Add to Cart</span>';
  ctaStack.insertBefore(btn, ctaStack.firstChild);
}

// The price on the Add to Cart button itself. The button stays pinned in view
// while the price row can scroll out of it, so the figure goes where the click
// is. It copies #modalPrice, which every window already keeps current, and
// stays empty until a sized product has its size: "from" is not a price to buy at.
function _syncCtaPrice() {
  var btn = document.getElementById('modalAddCartCta');
  var priceEl = document.getElementById('modalPrice');
  if (!btn || !priceEl) return;
  var tag = btn.querySelector('.cta-price');
  if (!tag) {
    tag = document.createElement('span');
    tag.className = 'cta-price';
    tag.dir = 'ltr';
    btn.appendChild(tag);
  }
  var idx = _openModalIdx();
  var p = typeof PRODUCTS !== 'undefined' && idx != null ? PRODUCTS[idx] : null;
  var sized = p && p.sizes && p.sizes.length;
  var picked = sized && typeof currentSizeIdx !== 'undefined' && p.sizes[currentSizeIdx];
  var now = priceEl.querySelector('.now-price') || priceEl.firstChild;
  tag.textContent = p && now && (!sized || picked) ? now.textContent.trim() : '';
}

function _watchModalPrice() {
  var priceEl = document.getElementById('modalPrice');
  if (!priceEl || typeof MutationObserver === 'undefined') return;
  new MutationObserver(_syncCtaPrice).observe(priceEl, { childList: true });
  _syncCtaPrice();
}

// ── INIT ───────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  _injectCartDrawer();
  _injectCartBtn();
  _injectModalCartBtn();
  _watchModalPrice();
  // Re-run setLang to translate freshly injected data-t elements
  if (typeof setLang === 'function' && typeof currentLang !== 'undefined') {
    setLang(currentLang);
  }
  updateCartBadge();
  renderCartDrawer();
  refreshQuoteLines();
  _watchProductModal();
});

document.addEventListener('sa:cart-change', function () {
  updateCartBadge();
  renderCartDrawer();
  if (typeof renderCheckout === 'function') renderCheckout();
});

document.addEventListener('sa:shipping-change', function () {
  renderCartDrawer();
  if (typeof renderCheckout === 'function') renderCheckout();
});
