/* ═══════════════════════════════════════════════════════════════
   site.js - Shared JavaScript for Sherman Art Works
   Sprint 17 - extracted from all 11 HTML pages
   ═══════════════════════════════════════════════════════════════ */

// ── CONSTANTS ──────────────────────────────────────────────────
const WA_NUMBER = '972523482278';
const CDN = 'https://res.cloudinary.com/doesupaf9/image/upload';

// ── LAUNCH DISCOUNT ────────────────────────────────────────────
// The launch promotion ended on 1 September 2026. Keep this at 0 so the banner,
// strike-through prices and launch savings stay off and the cart uses catalogue
// prices. The identical value lives in _launch.py and the payments Worker
// (sherman-payments/src/pricing.js); all three must change together if a future
// promotion deliberately reuses this mechanism.
const LAUNCH_DISCOUNT = 0;

// Inclusive through December 4 in Israel; the cutoff is midnight December 5.
const HANUKKAH_SALE_START = Date.parse('2026-10-12T00:00:00+03:00');
const HANUKKAH_SALE_END = Date.parse('2026-12-05T00:00:00+02:00');
function hanukkahSaleActive(now) {
  var at = now === undefined ? Date.now() : now;
  return at >= HANUKKAH_SALE_START && at < HANUKKAH_SALE_END;
}
function isHanukkahMenorah(slug) {
  return /^(silver|gold)-tone-(pearl-white|blue|clear|emerald-green|light-blue|terracotta|turquoise|white-blue)-(half-moon|rectangular|trapezoid)-menorah$/.test(slug || '');
}
// After expiry, restore dated offer markup for crawlers that execute JS too.
function refreshHanukkahOffers() {
  if (hanukkahSaleActive()) return;
  document.querySelectorAll('script[type="application/ld+json"]').forEach(function(script) {
    try {
      var data = JSON.parse(script.textContent);
      var changed = false;
      function walk(node) {
        if (!node || typeof node !== 'object') return;
        if (node['@type'] === 'Product' && isHanukkahMenorah((node.url || '').split('#')[1])) {
          var offer = node.offers;
          var spec = offer && offer.priceSpecification;
          if (spec && spec.priceType === 'https://schema.org/StrikethroughPrice') {
            offer.price = spec.price;
            delete offer.priceSpecification;
            delete offer.priceValidUntil;
            changed = true;
          }
        }
        Object.keys(node).forEach(function(key) { walk(node[key]); });
      }
      walk(data);
      if (changed) script.textContent = JSON.stringify(data);
    } catch (_) { /* Other schema blocks are independent of the campaign. */ }
  });
}
// ShoppingIL by Google: 10% off every catalogue product from Tuesday, November 3
// through Wednesday, November 11 in Israel (the owner ran it past the 4-5 November
// event days); the cutoff is midnight November 12. Menorahs
// keep their Hanukkah 20% (the two never add up) and private quotes keep their
// agreed price. The identical window lives in _shoppingil_sale.py and the
// payments Worker (sherman-payments/src/pricing.js); all three must agree.
const SHOPPINGIL_SALE_START = Date.parse('2026-11-03T00:00:00+02:00');
const SHOPPINGIL_SALE_END = Date.parse('2026-11-12T00:00:00+02:00');
const SHOPPINGIL_DISCOUNT = 0.10;
function shoppingilSaleActive(now) {
  var at = now === undefined ? Date.now() : now;
  return at >= SHOPPINGIL_SALE_START && at < SHOPPINGIL_SALE_END;
}

// Passover 2027 (evening of April 21) order-by notice. From February 1 the
// announcement bar, which every page and the checkout carry, gives the last day
// to order a made-to-order piece in time: both deadlines first, then Israel's
// only, and from March 26 the bar's usual text comes back. The last days allow
// 14 business days of making plus shipping; change them here. Israel time
// (summer time starts March 26, after both cutoffs).
const PASSOVER_NOTICE_START = Date.parse('2027-02-01T00:00:00+02:00');
const PASSOVER_LAST_DAY_ABROAD_END = Date.parse('2027-03-16T00:00:00+02:00'); // order by March 15
const PASSOVER_LAST_DAY_ISRAEL_END = Date.parse('2027-03-26T00:00:00+02:00'); // order by March 25
function passoverNoticeKey(now) {
  var at = now === undefined ? Date.now() : now;
  if (at < PASSOVER_NOTICE_START || at >= PASSOVER_LAST_DAY_ISRAEL_END) return null;
  return at < PASSOVER_LAST_DAY_ABROAD_END ? 'passover_bar_all' : 'passover_bar_israel';
}
// While the sale runs, structured data states the price the page shows and the
// merchant feed declares, so Google's price check agrees with both. The markup
// itself keeps catalogue prices: this runs only in the browser, only inside the
// window. Offers that already carry a struck price (the menorahs) are left alone.
function refreshShoppingilOffers() {
  if (!shoppingilSaleActive()) return;
  function cut(price) {
    var n = Number(price);
    return isFinite(n) && n > 0 ? String(Math.round(n * (1 - SHOPPINGIL_DISCOUNT))) : null;
  }
  document.querySelectorAll('script[type="application/ld+json"]').forEach(function(script) {
    try {
      var data = JSON.parse(script.textContent);
      var changed = false;
      function walk(node) {
        if (!node || typeof node !== 'object') return;
        var type = node['@type'];
        if ((type === 'Offer' || type === 'AggregateOffer') && !node.priceSpecification && !node.priceValidUntil) {
          if (type === 'Offer' && cut(node.price)) {
            node.priceSpecification = {
              '@type': 'UnitPriceSpecification',
              priceType: 'https://schema.org/StrikethroughPrice',
              price: String(node.price), priceCurrency: node.priceCurrency
            };
            node.price = cut(node.price);
            node.priceValidUntil = '2026-11-11';
            changed = true;
          } else if (type === 'AggregateOffer' && cut(node.lowPrice)) {
            node.lowPrice = cut(node.lowPrice);
            if (cut(node.highPrice)) node.highPrice = cut(node.highPrice);
            node.priceValidUntil = '2026-11-11';
            changed = true;
          }
        }
        Object.keys(node).forEach(function(key) { walk(node[key]); });
      }
      walk(data);
      if (changed) script.textContent = JSON.stringify(data);
    } catch (_) { /* Other schema blocks are independent of the campaign. */ }
  });
}

// A page that formats a price without naming the product is showing catalogue
// items (category cards, popups, the homepage "from" prices), so the store-wide
// sale reaches it too. The Worker always prices a named product.
function productDiscount(slug, now) {
  if (isHanukkahMenorah(slug) && hanukkahSaleActive(now)) return 0.20;
  if (String(slug || '').indexOf('quote:') !== 0 && shoppingilSaleActive(now)) return SHOPPINGIL_DISCOUNT;
  return LAUNCH_DISCOUNT;
}

function launchActive() { return LAUNCH_DISCOUNT > 0; }

// Sale price for one item, rounded to the nearest whole shekel. Must match the
// server's rounding (Math.round on the per-line unit) exactly.
function saleIls(ils) {
  return launchActive() ? Math.round(ils * (1 - LAUNCH_DISCOUNT)) : ils;
}

function launchPill() {
  var label = (T_SITE[currentLang] && T_SITE[currentLang].launch_pill) || '20% launch discount';
  return ' <span class="launch-pill">' + label + '</span>';
}

// ── USD PRICE LIST ─────────────────────────────────────────────
// International shoppers are quoted a fixed dollar price, not a live
// conversion. A figure that moves with the market between the shop page and the
// card is a figure nobody actually quoted, and dividing by a live rate produces
// prices like $138.72 that read as a currency widget rather than a price list.
//
// So the dollar price is a pure function of the shekel price at a PINNED rate,
// rounded UP to the nearest $5: pinned so it moves only when somebody decides to
// move it, up so a dollar figure never sits below the shekel one it came from.
// The pin is the same mid and the same 2% margin rates.js quotes with, which
// makes re-pinning a judgement about the market rather than about the formula.
//
// The identical pin and rounding live in the payments Worker (sherman-payments,
// src/pricing.js) and in _usd.py for the generators. All three must agree, for
// the same reason LAUNCH_DISCOUNT must: the Worker rebuilds the order total from
// the catalogue, and a one-dollar disagreement bounces the order.
//
// To re-pin: change USD_PIN_MID in all three, redeploy the Worker, re-run the
// generator chain. The live rate from /rate is still fetched, but only to cost
// the $45 international shipping in shekels. It never prices an item.
const USD_PIN_MID    = 3.06;
const USD_PIN_MARGIN = 0.02;
const USD_PIN_RATE   = USD_PIN_MID * (1 - USD_PIN_MARGIN);  // 2.9988
const USD_ROUND_TO   = 5;

function usdFromIls(ils) {
  return Math.ceil((Number(ils) / USD_PIN_RATE) / USD_ROUND_TO) * USD_ROUND_TO;
}

// Sale price in dollars, to the nearest whole dollar rather than the nearest $5.
// Catalogue prices want round numbers; a sale price is derived from one and
// nobody expects it round. Rounding this to $5 as well would quietly turn "20%
// off" into 17.9% off, which any shopper with a calculator can see is not what
// the banner promises.
function saleUsd(usd) {
  return launchActive() ? Math.round(usd * (1 - LAUNCH_DISCOUNT)) : usd;
}

// ── MONEY ──────────────────────────────────────────────────────
// The catalogue figure and the charged figure for one price, in one currency.
// `exempt` is the part the promotion does not apply to (a bundled tray), and it
// is held back natively in each currency rather than converted, so neither list
// is a rounding of the other.
function priceParts(ils, exempt, cur, slug) {
  var discount = productDiscount(slug);
  var ex = Math.max(0, Number(exempt) || 0);
  if (cur === 'ILS') {
    var reg = Math.round(Number(ils));
    var exIls = Math.round(ex);
    return { reg: reg, sale: discount > 0 ? Math.round(Math.max(0, reg - exIls) * (1 - discount)) + exIls : reg };
  }
  var regUsd = usdFromIls(ils);
  var exUsd  = ex ? usdFromIls(ex) : 0;
  return { reg: regUsd, sale: discount > 0 ? Math.round(Math.max(0, regUsd - exUsd) * (1 - discount)) + exUsd : regUsd };
}

function money(n, cur) {
  return cur === 'USD'
    ? '$' + Number(n).toLocaleString('en-US')
    : '₪' + Number(n).toLocaleString('en-IL');
}

function activeCurrency() { return currentCurrency === 'ILS' ? 'ILS' : 'USD'; }
function otherCurrency()  { return activeCurrency() === 'ILS' ? 'USD' : 'ILS'; }

// One formatter for every price on the site. Each category page used to carry
// its own near-identical copy, so changing how money is shown was a dozen edits
// and the next change would have been a dozen more.
//
// The trailing figure is no longer marked "approximately": it used to be an
// estimate of a shekel charge and is now an exact price from its own list. The
// shekel is only ever demoted, never dropped - English pages are read by plenty
// of Israelis, who expect to see a shekel price.
//
// `exempt` keeps the positional contract the page formatters were already
// called with, so nothing that calls these has to learn a new shape.
function formatMoney(ils, exempt, altAttr, slug) {
  var cur = activeCurrency();
  var oth = otherCurrency();
  var m   = priceParts(ils, exempt, cur, slug);
  var a   = priceParts(ils, exempt, oth, slug);
  var alt = ' <span ' + (altAttr || 'class="product-card-price-alt"') + '>' +
            money(a.sale, oth) + '</span>';

  if (m.sale === m.reg) return money(m.sale, cur) + alt;

  return '<span class="was-price">' + money(m.reg, cur) + '</span> ' +
         '<span class="now-price">' + money(m.sale, cur) + '</span>' +
         alt + salePill(slug);
}

function salePill(slug) {
  if (isHanukkahMenorah(slug) && hanukkahSaleActive()) {
    return ' <span class="launch-pill">' + (currentLang === 'he' ? '20% הנחת חנוכה' : '20% Hanukkah sale') + '</span>';
  }
  if (shoppingilSaleActive()) {
    var d = T_SITE[currentLang] || T_SITE.en;
    return ' <span class="launch-pill">' +
      d.shoppingil_pill.replace('ShoppingIL', '<span class="brand-name">ShoppingIL</span>') + '</span>';
  }
  return launchPill();
}

// The same figures, sized for the product modal rather than a card.
function formatMoneyModal(ils, exempt) {
  return formatMoney(ils, exempt,
    'style="font-size:0.78rem;color:var(--brown);font-weight:400;"');
}

// A bundled add-on - the matching tray, the matching plate - in the currency
// the shopper is actually reading. These figures used to be printed straight
// off the shekel catalogue with a hardcoded shekel sign, so a dollar shopper
// picked a $135 cup and was told the plate cost 301 of something.
//
// `baseIls` is the item the add-on attaches to, and it matters: the set price
// is what the shopper is charged, so the add-on's figure has to be the gap
// between the item alone and the set - both taken off the same dollar list the
// checkout rebuilds the order from - rather than the add-on converted on its
// own. Every price rounds up to the nearest $5 independently, so a separately
// converted add-on does not close that gap. A 520 shekel cup and a 301 shekel
// plate are $175 and $105 apiece but $275 together, and a row reading
// "$175 + $105 = $275" is the sort of arithmetic a shopper checks.
//
// The saving is then that figure against the add-on's own standalone price,
// which is the same figure its product page quotes. The percentage follows
// from the pair actually printed for the same reason saleUsd rounds the way it
// does: whatever discount the row claims, the two numbers beside it have to
// show it.
function addonParts(regularIls, bundleIls, baseIls, cur) {
  var c    = cur || activeCurrency();
  // Coerced before converting, because usdFromIls of a missing figure is NaN
  // and would put "$NaN" on the page where the shekel side quietly shows 0. An
  // add-on whose data is half-filled should render as no saving, not as noise.
  var to   = function (n) {
    var v = Number(n) || 0;
    return c === 'USD' ? (v > 0 ? usdFromIls(v) : 0) : Math.round(v);
  };
  var base = Math.max(0, Number(baseIls) || 0);
  var bun  = base ? to(base + (Number(bundleIls) || 0)) - to(base) : to(bundleIls);
  var reg  = to(regularIls);
  var sav  = Math.max(0, reg - bun);
  return {
    cur:     c,
    regular: money(reg, c),
    bundle:  money(bun, c),
    saving:  money(sav, c),
    pct:     reg > 0 ? Math.round((sav / reg) * 100) : 0,
    // The same three figures unformatted, for callers that quote a price in two
    // currencies at once and so cannot use a string already fixed to one.
    amounts: { regular: reg, bundle: bun, saving: sav }
  };
}

// The add-on's saving line, filled from a per-language template so word order
// stays the translator's decision rather than string concatenation's.
// Which finish an add-on carries. This cannot be a page-level string: the
// candlestick and kiddush landing pages list silver and gold side by side, and
// a single T_PAGE key described the gold trays and plates as "925 silver
// plating" under their own photos. Product names always name the plating (it is
// a standing copy rule), so the name is the one field that is right for
// whichever add-on is actually selected.
function addonIsGold(addon) {
  return /gold[- ]plated/i.test((addon && (addon.name_en || addon.id)) || '');
}

function addonSavingText(tpl, regularIls, bundleIls, baseIls) {
  var a = addonParts(regularIls, bundleIls, baseIls);
  return String(tpl).replace('{pct}', a.pct).replace('{amt}', a.saving);
}

// ── ORDER MESSAGES ─────────────────────────────────────────────
// A figure inside a WhatsApp or email order, as "what the shopper was quoted /
// what the studio banks". The shopper reads the message before sending it, so
// it leads with the currency they were shown; the studio prices, invoices and
// banks in shekels, so that figure rides along rather than being converted by
// hand at the other end. The cart's totals have always been written this way -
// these let the item and add-on lines match, instead of quoting a bare shekel
// figure to somebody who has been shopping in dollars the whole way.
function quotePair(amountIn) {
  var cur = activeCurrency();
  var oth = otherCurrency();
  return money(amountIn(cur), cur) + ' / ' + money(amountIn(oth), oth);
}

// A plain catalogue amount - an item price, a set total.
function quoteIls(ils) {
  return quotePair(function (c) {
    return c === 'USD' ? usdFromIls(ils) : Math.round(Number(ils) || 0);
  });
}

// One of an add-on's three figures. `pick` is 'bundle', 'regular' or 'saving';
// going through addonParts keeps the set price a gap from the item rather than
// a second conversion, so item + add-on still equals the set total the message
// quotes underneath them.
function quoteAddon(regularIls, bundleIls, baseIls, pick) {
  return quotePair(function (c) {
    return addonParts(regularIls, bundleIls, baseIls, c).amounts[pick || 'bundle'];
  });
}

// Backend that signs HYP Pay requests and verifies completed transactions.
// With this empty, the result pages report an order as awaiting confirmation
// rather than claiming it succeeded, because a redirect back from a payment
// page proves nothing on its own.
const PAYMENT_API = 'https://sherman-payments.shermanartworks.workers.dev';

// Master switch for card payment in the UI. Set false to take the Pay button
// off the checkout without touching anything else; WhatsApp ordering is
// unaffected either way, so this is the safe lever if payments ever misbehave.
const PAYMENTS_ENABLED = true;

// ── SHARED TRANSLATIONS (T_SITE) ───────────────────────────────
const T_SITE = {
  en: {
    hn_sale_tag: "The Hanukkah Sale",
    hn_sale_title: "Make this Hanukkah shine brighter.",
    hn_sale_off: "OFF",
    hn_sale_all: "All Hanukkah menorahs",
    hn_sale_terms: "20% off automatically · Ends December 4, 2026.",
    hn_sale_detail: "Handmade glass. Three distinctive shapes. Made with care in our studio in Israel.",
    hn_sale_cta: "Shop all menorahs",
    hn_sale_shapes: "Half-moon · Rectangular · Trapezoid",
    hn_sale_blue: "Blue",
    hn_sale_white: "Pearl white",
    hn_sale_green: "Emerald green",
    hn_sale_terracotta: "Terracotta",
    hn_sale_clear: "Clear",
    hn_sale_turquoise: "Turquoise",

    nav_shop:            'Shop',
    gold_rail_nav:       'The Gold Collection <span class="nav-dropdown-badge">New</span>',
    nav_custom:          'Custom Orders',
    nav_about:           'About',
    nav_contact:         'Contact',

    badge_soon:          'Coming Soon',

    launch_banner_pre:   'Official launch',
    launch_banner_text:  '20% off everything, site-wide',
    launch_pill:         '20% launch discount',
    shoppingil_bar:      '10% off the whole shop through Wednesday, November 11 ✦ menorahs 20% off',
    passover_bar_all:    '✦  Passover gifts: order by March 15 for delivery abroad, March 25 in Israel  ✦',
    passover_bar_israel: '✦  Passover gifts in Israel: order by March 25  ✦',
    shoppingil_pill:     '10% ShoppingIL sale',

    cat1_title:          'Candlesticks',
    cat2_title:          'Horns & Horn Goblets',
    cat3_title:          'Kiddush Cups',
    cat4_title:          'Trays & Bowls',
    cat5_title:          'Business Gifts',
    cat6_title:          'Mezuzahs',
    cat7_title:          'Shofars',
    cat8_title:          'Havdalah Sets',
    cat9_title:          'Hanukkah',

    // Shofar sub-categories - used by the nav on every page, not just the
    // shofar pages, so they live here rather than in a page dictionary.
    switch_all:          'All Shofars',
    switch_custom:       'Custom',
    switch_rams:         "Ram's Horn",
    switch_kudu:         'Kudu Horn',
    switch_candles_all:       'All Candlesticks',
    switch_candles_silver:    'Silver-Plated Candlesticks',
    switch_candles_gold:      'Gold-Plated Candlesticks',
    switch_candles_double:    'Double-Sided Glass Candlesticks',
    switch_candles_artisanal: 'Artisanal Glass Candlesticks',
    switch_cups_all:          'All Kiddush Cups',
    switch_cups_silver:       'Silver-Plated Kiddush Cups',
    switch_cups_gold:         'Gold-Plated Kiddush Cups',
    switch_trays_all:         'All Trays & Bowls',
    switch_trays_silver:      'Silver-Plated Trays & Bowls',
    switch_trays_gold:        'Gold-Plated Trays & Bowls',
    switch_trays_artisanal:   'Artisanal Trays & Bowls',
    switch_havdalah_all:      'All Havdalah Sets',
    switch_havdalah_silver:   'Silver-Plated Havdalah Sets',
    switch_havdalah_gold:     'Gold-Plated Havdalah Sets',
    switch_hanukkah_all:         'All Menorahs',
    switch_hanukkah_half_moon:   'Half-Moon Menorahs',
    switch_hanukkah_rectangular: 'Rectangular Menorahs',
    switch_hanukkah_trapezoid:   'Trapezoid Menorahs',

    cat_from:            'from',
    cat_cta_browse:      'Browse Collection',
    cat_cta_commission:  'Commission Yours',

    shipping_banner:     '✦  Custom Orders Are Welcome  ✦',

    footer_tagline:      'Handmade glass art & Judaica from Israel',
    footer_col_shop:     'Shop',
    footer_col_studio:   'Studio',
    footer_col_help:     'Help',
    nav_faq:             'FAQ',
    nav_guides:          'Buying Guides',
    footer_link_candles: 'Candlesticks',
    footer_link_shofars: 'Horns & Horn Goblets',
    footer_link_bowls:   'Trays & Bowls',
    footer_all_collections: 'All Collections',
    footer_copy:         '© 2026 Sherman Art Works. All rights reserved.',
    footer_badge:        'Handcrafted in Israel',
    nav_privacy:         'Privacy Policy',
    nav_terms:           'Terms of Service',
    nav_accessibility:   'Accessibility Statement',
    skip_to_content:     'Skip to main content',
    cart_item_added:     'Item added to cart',
    cart_item_removed:   'Item removed from cart',
    consent_sr:          'Cookie consent',
    consent_text:        'We use analytics cookies to understand how visitors use the site and to see whether our Google ads lead to orders. They are never used to target ads at you.',
    consent_more:        'Privacy Policy',
    consent_accept:      'Accept',
    consent_decline:     'Decline',
    add_cart:            'Add to Cart',
    quick_view:          'Quick view',
    color_note:          '* Colors and measurements may appear slightly different in person, as each item is handmade.',
    cart_title:          'Cart',
    cart_subtotal:       'Subtotal',
    cart_total:          'Total',
    cart_pay:            'Pay by card',
    cart_checkout:       'Order on WhatsApp',
    cart_review:         'Review order →',

    trust_handcrafted:   'Handcrafted in Israel',
    trust_generations:   'Three generations of artisans',
    trust_shipping:      'Ships worldwide',
    trust_secure:        'Secure ordering',

    // Pre-filled WhatsApp messages. setLang() switches every wa.me link that
    // carries one of these to the page language, and _he_pages.py bakes the
    // Hebrew into the /he/ pages from this same list.
    wa_msg_question:       'Hi, I have a question about Sherman Art Works.',
    wa_msg_menorahs:       'Hi, I have a question about Hanukkah menorahs.',
    wa_msg_custom_menorah: 'Hello, I would like to discuss a custom Hanukkah menorah.',
    wa_msg_shofar:         'Hi, I have a question about choosing a shofar.',
    wa_msg_mezuzah:        'Hi, I have a question about choosing a mezuzah case.',
    wa_msg_kiddush:        'Hi, I have a question about choosing a Kiddush cup.',
    wa_msg_havdalah:       'Hi, I have a question about choosing a Havdalah set.',
    wa_msg_menorah:        'Hi, I have a question about choosing a Hanukkah menorah.',
    wa_msg_candlesticks:   'Hi, I have a question about choosing Shabbat candlesticks.',
    wa_msg_wedding:        'Hi, I have a question about a wedding gift.',
    wa_msg_mitzvah:        'Hi, I have a question about a bar or bat mitzvah gift.',
    wa_msg_hanukkah_gift:  'Hi, I am looking for a Hanukkah gift.',
    wa_msg_glass_art:      "Hi, I'm interested in your handmade glass art",
    wa_msg_custom:         "Hi, I'm interested in a custom order.",
    wa_msg_corporate:      "Hi, I'm interested in a corporate or bulk order.",
  },
  he: {
    hn_sale_tag: "מבצע חנוכה",
    hn_sale_title: "מאירים את החנוכה שלכם.",
    hn_sale_off: "הנחה",
    hn_sale_all: "על כל החנוכיות",
    hn_sale_terms: "20% הנחה אוטומטית · עד 4 בדצמבר 2026.",
    hn_sale_detail: "זכוכית בעבודת יד. שלוש צורות ייחודיות. מיוצרות באהבה בסטודיו שלנו בישראל.",
    hn_sale_cta: "לכל החנוכיות",
    hn_sale_shapes: "חצי עיגול · מלבן · טרפז",
    hn_sale_blue: "כחול",
    hn_sale_white: "לבן פנינה",
    hn_sale_green: "ירוק",
    hn_sale_terracotta: "טרקוטה",
    hn_sale_clear: "שקוף",
    hn_sale_turquoise: "טורקיז",

    nav_shop:            'חנות',
    gold_rail_nav:       'קולקציית הזהב <span class="nav-dropdown-badge">חדש</span>',
    nav_custom:          'הזמנות בהתאמה אישית',
    nav_about:           'אודות',
    nav_contact:         'צור קשר',

    badge_soon:          'בקרוב',

    launch_banner_pre:   'השקה רשמית',
    launch_banner_text:  '20% הנחה על כל האתר',
    launch_pill:         'הנחת השקה 20%',
    shoppingil_bar:      '10% הנחה על כל האתר עד יום רביעי, 11 בנובמבר ✦ החנוכיות ב־20% הנחה',
    passover_bar_all:    '✦  מתנות לפסח: הזמינו עד 15 במרץ למשלוח לחו״ל, ועד 25 במרץ למשלוח בישראל  ✦',
    passover_bar_israel: '✦  מתנות לפסח: הזמינו עד 25 במרץ למשלוח בישראל  ✦',
    shoppingil_pill:     '10% הנחת ShoppingIL',

    cat1_title:          'פמוטים',
    cat2_title:          'קרניים וגביעי קרן',
    cat3_title:          'כוסות קידוש',
    cat4_title:          'מגשים וקערות',
    cat5_title:          'מתנות לעסקים',
    cat6_title:          'מזוזות',
    cat7_title:          'שופרות',
    cat8_title:          'סטי הבדלה',
    cat9_title:          'חנוכה',

    switch_all:          'כל השופרות',
    switch_custom:       'בהתאמה אישית',
    switch_rams:         'שופר איל',
    switch_kudu:         'שופר קודו',
    switch_candles_all:       'כל הפמוטים',
    switch_candles_silver:    'פמוטים בציפוי כסף',
    switch_candles_gold:      'פמוטים בציפוי זהב',
    switch_candles_double:    'פמוטים מזכוכית דו־צדדית',
    switch_candles_artisanal: 'פמוטים אומנותיים מזכוכית',
    switch_cups_all:          'כל כוסות הקידוש',
    switch_cups_silver:       'כוסות קידוש בציפוי כסף',
    switch_cups_gold:         'כוסות קידוש בציפוי זהב',
    switch_trays_all:         'כל המגשים והקערות',
    switch_trays_silver:      'מגשים וקערות בציפוי כסף',
    switch_trays_gold:        'מגשים וקערות בציפוי זהב',
    switch_trays_artisanal:   'מגשים וקערות אומנותיים',
    switch_havdalah_all:      'כל סטי ההבדלה',
    switch_havdalah_silver:   'סטי הבדלה בציפוי כסף',
    switch_havdalah_gold:     'סטי הבדלה בציפוי זהב',
    switch_hanukkah_all:         'כל החנוכיות',
    switch_hanukkah_half_moon:   'חנוכיות חצי עיגול',
    switch_hanukkah_rectangular: 'חנוכיות מלבניות',
    switch_hanukkah_trapezoid:   'חנוכיות טרפז',

    cat_from:            'מ-',
    cat_cta_browse:      'לקולקציה',
    cat_cta_commission:  'הזמינו אצלנו',

    shipping_banner:     '✦  הזמנות בהתאמה אישית מתקבלות בשמחה  ✦',

    footer_tagline:      'אמנות זכוכית ויודאיקה בעבודת יד מישראל',
    footer_col_shop:     'חנות',
    footer_col_studio:   'הסטודיו',
    footer_col_help:     'עזרה',
    nav_faq:             'שאלות ותשובות',
    nav_guides:          'מדריכי קנייה',
    footer_link_candles: 'פמוטים',
    footer_link_shofars: 'קרניים וגביעי קרן',
    footer_link_bowls:   'מגשים וקערות',
    footer_all_collections: 'כל הקולקציות',
    footer_copy:         '© 2026 שרמן ארט וורקס. כל הזכויות שמורות.',
    footer_badge:        'עבודת יד מישראל',
    nav_privacy:         'מדיניות פרטיות',
    nav_terms:           'תקנון',
    nav_accessibility:   'הצהרת נגישות',
    skip_to_content:     'דלג לתוכן הראשי',
    cart_item_added:     'פריט נוסף לסל',
    cart_item_removed:   'פריט הוסר מהסל',
    consent_sr:          'הסכמה לשימוש בעוגיות',
    consent_text:        'אנחנו משתמשים בעוגיות אנליטיקה כדי להבין איך מבקרים משתמשים באתר ולבדוק אם המודעות שלנו בגוגל מביאות הזמנות. הן לעולם לא משמשות להצגת פרסומות מותאמות אליכם.',
    consent_more:        'מדיניות פרטיות',
    consent_accept:      'אישור',
    consent_decline:     'לא תודה',
    add_cart:            'הוסף לסל',
    quick_view:          'תצוגה מהירה',
    color_note:          '* הצבעים והמידות עשויים להראות מעט שונים במציאות, מכיוון שכל פריט נעשה בעבודת יד.',
    cart_title:          'עגלה',
    cart_subtotal:       'סכום ביניים',
    cart_total:          'סה"כ',
    cart_pay:            'תשלום בכרטיס אשראי',
    cart_checkout:       'הזמינו ב-WhatsApp',
    cart_review:         'לסיכום הזמנה ←',

    trust_handcrafted:   'עבודת יד מישראל',
    trust_generations:   'שלושה דורות של אומנים',
    trust_shipping:      'משלוחים לכל העולם',
    trust_secure:        'הזמנה מאובטחת',

    wa_msg_question:       'שלום, יש לי שאלה לגבי שרמן ארט וורקס.',
    wa_msg_menorahs:       'שלום, יש לי שאלה לגבי חנוכיות.',
    wa_msg_custom_menorah: 'שלום, אשמח לשוחח על חנוכיה בהתאמה אישית.',
    wa_msg_shofar:         'שלום, יש לי שאלה לגבי בחירת שופר.',
    wa_msg_mezuzah:        'שלום, יש לי שאלה לגבי בחירת בית מזוזה.',
    wa_msg_kiddush:        'שלום, יש לי שאלה לגבי בחירת כוס קידוש.',
    wa_msg_havdalah:       'שלום, יש לי שאלה לגבי בחירת סט הבדלה.',
    wa_msg_menorah:        'שלום, יש לי שאלה לגבי בחירת חנוכיה.',
    wa_msg_candlesticks:   'שלום, יש לי שאלה לגבי בחירת פמוטים לשבת.',
    wa_msg_wedding:        'שלום, יש לי שאלה לגבי מתנה לחתונה.',
    wa_msg_mitzvah:        'שלום, יש לי שאלה לגבי מתנה לבר או בת מצווה.',
    wa_msg_hanukkah_gift:  'שלום, אני מחפש/ת מתנה לחנוכה.',
    wa_msg_glass_art:      'שלום, אני מתעניין/ת באמנות הזכוכית שלכם בעבודת יד.',
    wa_msg_custom:         'שלום, אני מתעניין/ת בהזמנה אישית.',
    wa_msg_corporate:      'שלום, אני מתעניין/ת בהזמנה עסקית או בכמות גדולה.',
  }
};

// ── ESCAPE HELPERS (used by category-page render functions) ─────
function escapeHtml(s) { return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function escapeAttr(s) { return (s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }

// ── PRODUCT PAGES ───────────────────────────────────────────────
// Each product's own page (written by _product_pages.py), in the page language.
// The product windows link to it, and so does the name on every card.
function productPageUrl(product) {
  return (currentLang === 'he' ? '/he' : '') + '/products/' + product.id + '.html';
}

// A click anywhere on a card opens the product's own page, as on most shops;
// the card's Quick view button opens the product window instead. A click with
// a modifier key opens the page in a new tab, as the name link would.
function cardClick(event, url) {
  if (event.ctrlKey || event.metaKey || event.shiftKey) {
    window.open(url, '_blank', 'noopener');
    return;
  }
  location.href = url;
}

// The card name is a real link to the same page. The browser follows it, so
// the card's own click handler must not run as well.
function cardLinkClick(event) {
  event.stopPropagation();
  return true;
}

// ── PRODUCT WINDOW HISTORY ──────────────────────────────────────
// Opening the product window adds a step to the browser history, so Back (the
// back gesture on a phone above all) closes the window instead of leaving the
// shop page. The address carries the product's #id while the window is open.
let productWindowStep = false;

function productWindowOpened(id) {
  if (history.state && history.state.saWindow) {
    history.replaceState(history.state, '', '#' + id);
  } else {
    // Arriving on a #id link opens the window straight away; the step under
    // it is the shop page itself.
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    history.pushState({ saWindow: true }, '', '#' + id);
  }
  productWindowStep = true;
}

// Switching color or finish inside the window shows another product.
function productWindowShows(id) {
  history.replaceState(history.state, '', '#' + id);
}

// Closing the window with its X, Escape or Add to Cart takes the step back
// off the history; the popstate that follows finds the window already shut.
function productWindowClosed() {
  if (productWindowStep && history.state && history.state.saWindow) {
    productWindowStep = false;
    history.back();
    return;
  }
  productWindowStep = false;
  history.replaceState(null, '', location.pathname + location.search);
}

window.addEventListener('popstate', function () {
  if (!productWindowStep || (history.state && history.state.saWindow)) return;
  productWindowStep = false;
  if (typeof closeModal === 'function') closeModal();
});

// ── STATE ───────────────────────────────────────────────────────
let currentLang     = 'en';
let currentCurrency = 'USD';
let usdRate         = null;
// The rate for costing a dollar amount in shekels, which is the opposite
// direction from quoting a shekel price in dollars and therefore a different
// number. Only the $45 international shipping needs it. See loadUsdRate.
let usdCostRate     = null;

// ── EXCHANGE RATE ───────────────────────────────────────────────
// This no longer prices anything. Item prices come off the pinned USD list
// above, which is the whole point of pinning: a shopper cannot see one figure on
// the shop page and a different one at the card because the market moved between
// the two.
//
// What is still live, and has to be, is the $45 international shipping. That is
// quoted in dollars and has to be costed in shekels for a shekel-charged order,
// so it converts at whatever the day's rate is. Taken from the payment backend
// rather than fetched here, so the figure on the page is the one the order is
// costed with; two independent fetches of a moving rate disagree, and that gap
// would trip the backend's own total check on orders that were never wrong.
const FALLBACK_USD_RATE = 3.06 * 0.98;
// Costing $45 in shekels needs the rate that leans the other way, exactly as
// rates.js costRate() does. Reading `rate` here instead of `cost_rate` was a
// real bug: it put ₪135 of shipping on the page against the ₪140 the Worker
// rebuilds, so the totals check rejected the first attempt at EVERY
// international card order and made the shopper press Pay twice, watching the
// price go up in between. The two figures now come from the same two rates the
// backend uses, in the same directions.
const FALLBACK_USD_COST_RATE = 3.06 * 1.02;

async function loadUsdRate() {
  const rn = document.getElementById('rateNote');
  try {
    if (typeof PAYMENT_API !== 'string' || !PAYMENT_API) throw new Error('no backend');
    // Not AbortSignal.timeout(): iOS 15 lacks it, and the throw would leave
    // those shoppers on the estimated rate for good.
    const c = new AbortController();
    const t = setTimeout(function() { c.abort(); }, 6000);
    const res = await fetch(PAYMENT_API + '/rate', { signal: c.signal });
    clearTimeout(t);
    if (!res.ok) throw new Error('rate endpoint ' + res.status);
    const data = await res.json();
    if (!data || !isFinite(data.rate)) throw new Error('no rate');
    usdRate = data.rate;
    // Older backends did not send cost_rate. Falling back to the quote rate
    // would silently reintroduce the ₪5 shipping gap, so fall back to the
    // pinned cost rate instead - wrong by a little is recoverable, wrong in the
    // direction that trips the totals check is not.
    usdCostRate = isFinite(data.cost_rate) ? data.cost_rate : FALLBACK_USD_COST_RATE;
    if (rn) rn.textContent = 'Rate updated ' + (data.date || 'today');
  } catch (e) {
    // Same base and direction as the backend's own fallback, so a shopper who
    // loads the page while the backend is unreachable still sees a figure in
    // the same neighbourhood as the one they would be charged.
    usdRate = FALLBACK_USD_RATE;
    usdCostRate = FALLBACK_USD_COST_RATE;
    if (rn) rn.textContent = 'Est. rate';
  }
  // Duck-typed hooks - only run if page defines them
  renderProductCards();
  if (typeof renderCheckout === 'function') renderCheckout();
  if (typeof renderPrivacy  === 'function') renderPrivacy();
  if (typeof renderTerms    === 'function') renderTerms();
  if (typeof renderShipping === 'function') renderShipping();
  if (typeof renderA11y     === 'function') renderA11y();
  updatePrices();
}

// ── PRICE HELPERS ───────────────────────────────────────────────
function ilsToUsd(ils) { return usdRate ? ils / usdRate : null; }

function updatePrices() {
  // Updates homepage "from ₪X" / "from $X" spans
  var fromLabel = (T_SITE[currentLang] && T_SITE[currentLang].cat_from)
    || (typeof T_PAGE !== 'undefined' && T_PAGE[currentLang] && T_PAGE[currentLang].cat_from)
    || 'from';
  // No longer waits on the live rate: the dollar figure comes off the pinned
  // price list, so these cards are correct on first paint instead of showing
  // shekels until /rate answers.
  var cur = activeCurrency();
  document.querySelectorAll('.cat-card-from[data-min-ils]').forEach(function(el) {
    var ils = parseInt(el.dataset.minIls, 10);
    if (!isFinite(ils)) return;
    var card = el.closest('a');
    var slug = card && /hanukkah-menorahs\.html/.test(card.getAttribute('href') || '')
      ? 'silver-tone-blue-half-moon-menorah' : null;
    var p = priceParts(ils, 0, cur, slug);
    if (p.sale !== p.reg) {
      el.innerHTML = fromLabel + ' <span class="was-price">' + money(p.reg, cur) + '</span> ' +
                     '<span class="now-price">' + money(p.sale, cur) + '</span>';
    } else {
      el.textContent = fromLabel + ' ' + money(p.sale, cur);
    }
  });
}

// ── CURRENCY ────────────────────────────────────────────────────
// Currency follows language, because that is what the choice of language is
// actually telling us: somebody reading the English site is overwhelmingly not
// paying in shekels, and asking them to find a second toggle to see a price they
// can judge is friction on the one screen where friction is expensive.
//
// A currency clicked by hand outranks that default, but only for as long as the
// shopper stays in the language they clicked it in. Changing language is itself
// a statement about who is reading, and a stale toggle that outlives it strands
// people on the wrong currency for good: pick the shekel once and every English
// page afterwards quotes shekels, with no way back short of clearing the
// browser. So the choice is stored against the language it was made in - it
// survives moving from one English page to the next, and gives way when the
// shopper switches language.
var CUR_KEY = 'sa_cur';
var CUR_LANG_KEY = 'sa_cur_lang';

function currencyForLang(l) { return l === 'he' ? 'ILS' : 'USD'; }

// The currency a given language should land on: whatever is already showing if
// we are still in the language that set it, otherwise that language's default.
// So a first visit to /he/ starts in shekels, a first visit to an English page
// starts in dollars, and a shopper reading the English pages in shekels keeps
// them right through to checkout.
function currencyFor(l) {
  try {
    if (localStorage.getItem(CUR_LANG_KEY) === l) {
      var stored = localStorage.getItem(CUR_KEY);
      if (stored === 'ILS' || stored === 'USD') return stored;
    }
  } catch (e) {}
  return currencyForLang(l);
}

// The shopper clicked a currency button. Nothing to record beyond the currency
// itself: setCurrencyState stamps it with the current language, which is what
// makes it stick until that language changes.
function setCurrency(cur) {
  applyCurrency(cur);
}

// State only, no repaint. setLang sets the currency through this and then does
// its own single pass of renders, so switching language does not render the page
// twice over.
function setCurrencyState(cur) {
  currentCurrency = (cur === 'ILS') ? 'ILS' : 'USD';
  var btnILS = document.getElementById('btnILS');
  var btnUSD = document.getElementById('btnUSD');
  if (btnILS) btnILS.classList.toggle('active', currentCurrency === 'ILS');
  if (btnUSD) btnUSD.classList.toggle('active', currentCurrency === 'USD');
  // Stamped with the language it belongs to, so the next page load can tell a
  // choice still in force from one the shopper has since switched away from.
  try {
    localStorage.setItem(CUR_KEY, currentCurrency);
    localStorage.setItem(CUR_LANG_KEY, currentLang);
  } catch (e) {}
}

function applyCurrency(cur) {
  setCurrencyState(cur);
  renderProductCards();
  updatePrices();
  // Cart surfaces quote prices too, and international shipping is converted from
  // USD - without this the drawer and checkout keep the old currency until the
  // next render for some other reason.
  if (typeof renderShipping === 'function') renderShipping();
  if (typeof renderCheckout === 'function') renderCheckout();
  if (typeof renderCartDrawer === 'function') renderCartDrawer();
  if (typeof renderModal === 'function' && typeof currentModalIdx !== 'undefined' && currentModalIdx != null) renderModal();
}

// ── LANGUAGE ────────────────────────────────────────────────────
// The URL decides the language a page opens in: /he/ pages are Hebrew and every
// other page is English, whatever the last page saved. Following the saved
// value made an English page re-render in Hebrew after any visit to a /he/
// page. Only the pages both languages share (checkout and the payment results)
// follow it, and the page the shopper came from has just written it.
function pageLang() {
  if (window.__SA_LANG) return window.__SA_LANG;
  var path = location.pathname;
  if (/^\/he(\/|$)/.test(path)) return 'he';
  if (/\/(checkout|payment-success|payment-failed)(\.html)?$/.test(path)) {
    return localStorage.getItem('sa_lang') || 'en';
  }
  return 'en';
}

function setLang(l) {
  currentLang = l;
  // Before the renders below, so they paint in the right currency on the first
  // pass rather than in the old one and then again in the new.
  setCurrencyState(currencyFor(l));
  var sitePart = T_SITE[l] || {};
  var pagePart = (typeof T_PAGE !== 'undefined' && T_PAGE[l]) ? T_PAGE[l] : {};
  var dict = Object.assign({}, sitePart, pagePart);
  document.querySelectorAll('[data-t]').forEach(function(el) {
    var val = dict[el.dataset.t];
    if (val === undefined) return;
    // Use innerHTML only for known rich-text keys; textContent for everything else.
    // gold_rail_nav includes the New badge, which
    // textContent would strip on the first language toggle. _he_pages.py mirrors
    // this same prefix so the baked Hebrew pages keep the badge too.
    if (el.dataset.t === 'story_body' || el.dataset.t === 'craft_body' ||
        el.dataset.t.indexOf('gold_rail_') === 0) {
      el.innerHTML = val;
    } else {
      el.textContent = val;
    }
  });
  document.querySelectorAll('[data-alt-en][data-alt-he]').forEach(function(img) {
    img.alt = l === 'he' ? img.dataset.altHe : img.dataset.altEn;
  });
  // The hero "Ask on WhatsApp" button (Kiddush cups, business gifts) is href="#"
  // in the markup and opens a chat pre-filled from the page's wa_hero_msg.
  var waHero = document.getElementById('waLink');
  if (waHero) {
    waHero.href = 'https://wa.me/' + WA_NUMBER + '?text=' +
      encodeURIComponent(dict.wa_hero_msg || dict.wa_msg_question);
  }
  localizeWaLinks(dict);
  document.documentElement.lang = l;
  document.documentElement.dir  = l === 'he' ? 'rtl' : 'ltr';
  var btnEN = document.getElementById('btnEN');
  var btnHE = document.getElementById('btnHE');
  if (btnEN) btnEN.classList.toggle('active', l === 'en');
  if (btnHE) btnHE.classList.toggle('active', l === 'he');
  localStorage.setItem('sa_lang', l);
  renderProductCards();
  if (typeof renderCheckout === 'function') renderCheckout();
  if (typeof renderPrivacy  === 'function') renderPrivacy();
  if (typeof renderTerms    === 'function') renderTerms();
  if (typeof renderShipping === 'function') renderShipping();
  if (typeof renderA11y     === 'function') renderA11y();
  if (typeof renderPayment  === 'function') renderPayment();
  if (typeof renderCartDrawer === 'function') renderCartDrawer();
  if (typeof renderModal === 'function' && typeof currentModalIdx !== 'undefined' && currentModalIdx != null) renderModal();
  // The category "from" prices are not part of any render hook, so without this
  // an in-page language switch relabels the whole page and leaves them quoting
  // the currency the shopper just switched away from.
  updatePrices();
}

// The shop pages draw every card image with loading="lazy", which holds even the
// top row back until the page has been laid out. The first four cards on screen
// are what a visitor sees on arrival, so they load straight away, and the first
// of them ahead of the rest: it is usually the largest image in view. Pages that
// already raise an image (the homepage hero, a product page's main photo) keep
// that one as the only high-priority image.
function prioritizeCardImages() {
  var raised = document.querySelector('img[fetchpriority="high"], link[rel="preload"][as="image"]');
  var shown = 0;
  document.querySelectorAll('.product-card-img-wrap img').forEach(function(img) {
    if (shown >= 4 || img.closest('[hidden]')) return;
    if (img.getAttribute('loading') === 'lazy') img.setAttribute('loading', 'eager');
    if (shown === 0 && !raised) img.setAttribute('fetchpriority', 'high');
    shown++;
  });
}

// Every repaint of a shop grid from here goes through this, so the top row keeps
// its head start whichever change (language, currency, exchange rate) caused it.
function renderProductCards() {
  if (typeof renderProducts !== 'function') return;
  renderProducts();
  prioritizeCardImages();
}

// The markup's WhatsApp links carry their pre-filled message in English (the
// /he/ pages have it baked in Hebrew). A link whose message is one of T_SITE's
// wa_msg_ texts, in either language, is rewritten in this one; any other text,
// such as a product enquiry the page built itself, is left alone. Nothing is
// cached on the link, since a product window reuses its button for each item.
function localizeWaLinks(dict) {
  var keys = Object.keys(T_SITE.en).filter(function(k) { return k.indexOf('wa_msg_') === 0; });
  document.querySelectorAll('a[href*="wa.me/"]').forEach(function(a) {
    var m = a.getAttribute('href').match(/[?&]text=([^&#]*)/);
    if (!m) return;
    var text;
    try { text = decodeURIComponent(m[1]); } catch (e) { return; }
    var key = keys.find(function(k) { return T_SITE.en[k] === text || T_SITE.he[k] === text; });
    if (key && dict[key]) a.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(dict[key]);
  });
}

// ── NAV ─────────────────────────────────────────────────────────
function toggleNav() {
  var b = document.getElementById('hamburger');
  var n = document.getElementById('mobileNav');
  var o = b.classList.toggle('open');
  n.classList.toggle('open', o);
  b.setAttribute('aria-expanded', o);
  n.setAttribute('aria-hidden', !o);
  fitMobileNav();
}
// The open panel lives in the sticky header, so it scrolls by itself. Cap it
// at the space left below the header, which shrinks while the top bar and
// banners are still on screen above it.
function fitMobileNav() {
  var n = document.getElementById('mobileNav');
  if (!n || !n.classList.contains('open')) return;
  n.style.maxHeight = Math.max(240, window.innerHeight - n.getBoundingClientRect().top) + 'px';
}
window.addEventListener('resize', fitMobileNav);
window.addEventListener('scroll', fitMobileNav, { passive: true });
function closeMobileNav() {
  var b = document.getElementById('hamburger');
  var n = document.getElementById('mobileNav');
  b.classList.remove('open');
  n.classList.remove('open');
  b.setAttribute('aria-expanded', 'false');
  n.setAttribute('aria-hidden', 'true');
}
function toggleShopDropdown(e) {
  if (e) e.stopPropagation();
  var t = document.querySelector('.nav-dropdown-toggle');
  var m = document.querySelector('.nav-dropdown-menu');
  if (!t || !m) return;
  var open = t.getAttribute('aria-expanded') === 'true';
  t.setAttribute('aria-expanded', String(!open));
  m.classList.toggle('open', !open);
}
function toggleMobileShop(e) {
  if (e) e.stopPropagation();
  var t = document.querySelector('.mobile-shop-toggle');
  var m = document.querySelector('.mobile-shop-menu');
  if (!t || !m) return;
  var open = t.getAttribute('aria-expanded') === 'true';
  t.setAttribute('aria-expanded', String(!open));
  m.classList.toggle('open', !open);
}
// Every page's mobile shop list has each category's sub-categories as a flat
// run of .mobile-shop-sub links after it. Fold each run behind a chevron on
// its parent row so the list opens short; the group holding the current page
// starts open. Done here so the 80-odd hand-kept and generated pages keep
// their markup.
function initMobileShopGroups() {
  var menu = document.querySelector('.mobile-shop-menu');
  if (!menu) return;
  var page = function(href) { return (href || '').split('#')[0].split('/').pop().replace(/\.html$/, ''); };
  var here = page(location.pathname) || 'index';
  var n = 0;
  Array.prototype.slice.call(menu.children).forEach(function(parent) {
    if (parent.tagName !== 'A' || parent.classList.contains('mobile-shop-sub')) return;
    var subs = [];
    for (var s = parent.nextElementSibling; s && s.classList.contains('mobile-shop-sub'); s = s.nextElementSibling) subs.push(s);
    if (!subs.length) return;
    n++;
    var group = document.createElement('div');
    var row   = document.createElement('div');
    var list  = document.createElement('div');
    var btn   = document.createElement('button');
    group.className = 'mobile-shop-group';
    row.className   = 'mobile-shop-row';
    list.className  = 'mobile-shop-sublist';
    list.id         = 'mobileShopSub' + n;
    if (!parent.id) parent.id = 'mobileShopCat' + n;
    btn.type      = 'button';
    btn.className = 'mobile-shop-group-toggle';
    btn.setAttribute('aria-controls', list.id);
    btn.setAttribute('aria-labelledby', parent.id);
    btn.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 L6 7.5 L9 4.5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    menu.insertBefore(group, parent);
    row.appendChild(parent);
    row.appendChild(btn);
    subs.forEach(function(a) { list.appendChild(a); });
    group.appendChild(row);
    group.appendChild(list);
    var open = [parent].concat(subs).some(function(a) { return page(a.getAttribute('href')) === here; });
    btn.setAttribute('aria-expanded', String(open));
    list.classList.toggle('open', open);
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      var o = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(o));
      list.classList.toggle('open', o);
    });
  });
}

// Click-outside closes dropdown
document.addEventListener('click', function(e) {
  if (e.target.closest('.nav-dropdown')) return;
  var t = document.querySelector('.nav-dropdown-toggle');
  var m = document.querySelector('.nav-dropdown-menu');
  if (t && m) { t.setAttribute('aria-expanded', 'false'); m.classList.remove('open'); }
});

// Escape closes dropdown + modal
document.addEventListener('keydown', function(e) {
  if (e.key !== 'Escape') return;
  // An open dialog (cart, search) closes itself on Escape. Without this the
  // same key press would also shut the product window underneath it.
  if (document.querySelector('dialog[open]')) return;
  document.querySelectorAll('.nav-dropdown-toggle, .mobile-shop-toggle').forEach(function(t) {
    t.setAttribute('aria-expanded', 'false');
    var s = t.nextElementSibling;
    if (s) s.classList.remove('open');
  });
  if (typeof closeModal === 'function') closeModal();
});

// ── GA4 - CONSENT-GATED ─────────────────────────────────────────
// gtag.js loads only after the visitor accepts the cookie banner.
// Choice persists in localStorage('sa_consent') with a cookie fallback:
// in-app browsers (WhatsApp/Instagram) and private mode can drop
// localStorage writes, and cookies also survive www/apex host switches.
var GA4_ID = 'G-J55QNV6GF1';

function _consentCookieDomain() {
  var h = location.hostname;
  if (h === 'localhost' || /^[0-9.:]+$/.test(h)) return '';
  var parts = h.split('.');
  if (parts.length < 2) return '';
  return '; domain=.' + parts.slice(-2).join('.');
}
function _setConsent(v) {
  try { localStorage.setItem('sa_consent', v); } catch (e) {}
  try {
    document.cookie = 'sa_consent=' + v + '; max-age=31536000; path=/; SameSite=Lax' + _consentCookieDomain();
  } catch (e) {}
}
function _getConsent() {
  var v = null;
  try { v = localStorage.getItem('sa_consent'); } catch (e) {}
  if (v === 'granted' || v === 'denied') return v;
  var m = document.cookie.match(/(?:^|;\s*)sa_consent=(granted|denied)/);
  return m ? m[1] : null;
}

// Our own visits, so testing does not read as shoppers in the cart reports.
// Opening any page with ?internal=1 marks this browser for good (?internal=0
// unmarks it), and GA4's Internal traffic data filter drops what it sends.
function _isInternalVisit() {
  var flag = null;
  try { flag = new URLSearchParams(location.search).get('internal'); } catch (e) {}
  try {
    if (flag === '1') localStorage.setItem('sa_internal', '1');
    if (flag === '0') localStorage.removeItem('sa_internal');
    return localStorage.getItem('sa_internal') === '1';
  } catch (e) {
    return flag === '1';
  }
}

// Whether this browser arrived through one of our ads, so a card order can say
// so (privacy.html: "Ad visits" and sa_ad). It runs whatever the cookie choice,
// because GA4 already covers the shoppers who accept and most buyers do not.
// Only the kind of ad and the UTC date are kept: the click id is read here and
// dropped, and nothing leaves the browser except with a card order.
var SA_AD_KEY = 'sa_ad';
var SA_AD_WINDOW_DAYS = 30;
var SA_PAID_MEDIUMS = ['cpc', 'ppc', 'paid', 'paid_social', 'paidsocial', 'display', 'cpm'];
(function _noteAdVisit() {
  var p;
  try { p = new URLSearchParams(location.search); } catch (e) { return; }
  var via = (p.get('gclid') || p.get('gbraid') || p.get('wbraid')) ? 'google_ads'
    : SA_PAID_MEDIUMS.indexOf(String(p.get('utm_medium') || '').toLowerCase()) !== -1 ? 'other_ad'
    : null;
  if (!via) return;
  try {
    localStorage.setItem(SA_AD_KEY, JSON.stringify({ via: via, d: new Date().toISOString().slice(0, 10) }));
  } catch (e) {}
})();

// The ad note a card order carries, or null. A note older than the window is
// deleted here rather than sent.
function saAdVisitForOrder() {
  var v = null;
  try { v = JSON.parse(localStorage.getItem(SA_AD_KEY)); } catch (e) {}
  if (!v || (v.via !== 'google_ads' && v.via !== 'other_ad') || !/^\d{4}-\d{2}-\d{2}$/.test(v.d || '')) {
    return null;
  }
  var today = new Date().toISOString().slice(0, 10);
  var days = Math.round((Date.parse(today) - Date.parse(v.d)) / 86400000);
  if (!(days <= SA_AD_WINDOW_DAYS)) { saClearAdVisit(); return null; }
  return { via: v.via, d: v.d };
}

// Once an order is paid, so a later order is not credited to the same click.
function saClearAdVisit() {
  try { localStorage.removeItem(SA_AD_KEY); } catch (e) {}
}

// Whether this browser opened a link sent from the share page, the unlisted
// page family uses to send old clients product links instead of photos. Its
// links carry ?ref=share, so a card order can say so and the studio can see
// what those links sell (privacy.html: sa_shared). Same rules as sa_ad: only the
// date is kept, and it leaves the browser only with an order.
var SA_SHARED_KEY = 'sa_shared';
(function _noteSharedVisit() {
  var p;
  try { p = new URLSearchParams(location.search); } catch (e) { return; }
  if (p.get('ref') !== 'share') return;
  try {
    localStorage.setItem(SA_SHARED_KEY, JSON.stringify({ via: 'share_page', d: new Date().toISOString().slice(0, 10) }));
  } catch (e) {}
})();

// The shared-link note an order carries, or null, on the ad note's 30 days.
function saSharedVisitForOrder() {
  var v = null;
  try { v = JSON.parse(localStorage.getItem(SA_SHARED_KEY)); } catch (e) {}
  if (!v || v.via !== 'share_page' || !/^\d{4}-\d{2}-\d{2}$/.test(v.d || '')) return null;
  var today = new Date().toISOString().slice(0, 10);
  var days = Math.round((Date.parse(today) - Date.parse(v.d)) / 86400000);
  if (!(days <= SA_AD_WINDOW_DAYS)) { saClearSharedVisit(); return null; }
  return { via: v.via, d: v.d };
}

function saClearSharedVisit() {
  try { localStorage.removeItem(SA_SHARED_KEY); } catch (e) {}
}

// A local dev server is never a shopper. Events still queue in dataLayer, where
// they can be inspected, but gtag.js is never loaded so nothing reaches GA4.
function _isDevHost() {
  var h = location.hostname;
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || /\.(localhost|test)$/.test(h);
}

function loadGA4() {
  if (window.__ga4Loaded) return;
  window.__ga4Loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  // Purchases are shared with Google Ads to measure the ads (privacy.html,
  // Google Analytics and Google Ads). Google signals and ad personalization
  // stay off, so the visit is never used to build audiences or target ads.
  var cfg = { allow_google_signals: false, allow_ad_personalization_signals: false };
  if (_isInternalVisit()) cfg.traffic_type = 'internal';
  gtag('config', GA4_ID, cfg);
  if (_isDevHost()) return;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
  document.head.appendChild(s);
}

// While the banner is up, css/site.css keeps the page and the product window
// clear of it. It needs the banner's height, which varies with width, language
// and text size.
var _consentSizer = null;
function _makeRoomForConsent(banner) {
  var root = document.documentElement;
  function measure() {
    root.style.setProperty('--consent-h', banner.getBoundingClientRect().height + 'px');
  }
  root.classList.add('consent-open');
  measure();
  if (typeof ResizeObserver === 'undefined') return;
  _consentSizer = new ResizeObserver(measure);
  _consentSizer.observe(banner, { box: 'border-box' });
}

function hideConsentBanner() {
  var b = document.getElementById('consentBanner');
  if (_consentSizer) { _consentSizer.disconnect(); _consentSizer = null; }
  if (b) b.remove();
  document.documentElement.classList.remove('consent-open');
  document.documentElement.style.removeProperty('--consent-h');
  // An ad click opens the product window under the banner. Focusing its Add to
  // Cart keeps that button in view as the window grows back; focusing <main>
  // would put focus behind the window.
  var next = document.querySelector('.product-modal.open .cart-cta') || document.querySelector('main');
  if (next) next.focus();
}
function acceptConsent() {
  _setConsent('granted');
  hideConsentBanner();
  loadGA4();
}
function declineConsent() {
  _setConsent('denied');
  hideConsentBanner();
}

function initConsent() {
  var c = _getConsent();
  if (c === 'granted') { loadGA4(); return; }
  if (c === 'denied') return;
  if (document.getElementById('consentBanner')) return;
  var div = document.createElement('div');
  div.className = 'consent-banner';
  div.id = 'consentBanner';
  div.setAttribute('role', 'dialog');
  div.setAttribute('aria-modal', 'false');
  div.setAttribute('aria-labelledby', 'consentBannerTitle');
  div.innerHTML =
    '<p class="sr-only" id="consentBannerTitle" data-t="consent_sr">Cookie consent</p>' +
    '<p class="consent-text"><span data-t="consent_text">We use analytics cookies to understand how visitors use the site and to see whether our Google ads lead to orders. They are never used to target ads at you.</span> ' +
    // Root-absolute: a relative href resolved to /products/privacy.html on
    // the product pages, which does not exist.
    '<a href="' + (pageLang() === 'he' ? '/he/' : '/') + 'privacy.html" data-t="consent_more">Privacy Policy</a></p>' +
    '<div class="consent-actions">' +
      '<button type="button" class="consent-btn consent-accept" id="consentAcceptBtn" data-t="consent_accept" onclick="acceptConsent()">Accept</button>' +
      '<button type="button" class="consent-btn consent-decline" data-t="consent_decline" onclick="declineConsent()">Decline</button>' +
    '</div>';
  div.addEventListener('keydown', function(e) { if (e.key === 'Escape') declineConsent(); });
  document.body.appendChild(div);
  _makeRoomForConsent(div);
  setTimeout(function() {
    var btn = document.getElementById('consentAcceptBtn');
    if (btn) btn.focus();
  }, 200);
}

function trackGA4(eventName, params) {
  if (typeof gtag === 'function') gtag('event', eventName, params || {});
}
document.addEventListener('click', function(e) {
  if (e.target.closest('.floating-wa')) {
    trackGA4('whatsapp_click', { location: 'floating_button' });
  }
  if (e.target.closest('.btn-order')) {
    var c = e.target.closest('.product-card');
    var n = c && c.querySelector('.product-card-name');
    trackGA4('whatsapp_click', { location: 'product_card', product_name: n ? n.textContent : '' });
  }
  // Opening a product is reported as view_item by cart.js, which watches the
  // modal itself: every Details button stops its click from bubbling up to here.
  if (e.target.closest('#modalOrderCta')) {
    var mn = document.getElementById('modalName');
    trackGA4('whatsapp_click', { location: 'product_modal', product_name: mn ? mn.textContent : '' });
  }
  if (e.target.closest('#modalEmailCta')) {
    var mn2 = document.getElementById('modalName');
    trackGA4('email_click', { location: 'product_modal', product_name: mn2 ? mn2.textContent : '' });
  }
  if (e.target.closest('.cta-link.wa') || e.target.closest('.btn-wa')) {
    trackGA4('whatsapp_click', { location: 'page_cta' });
  }
  if (e.target.closest('.cta-link.mail')) {
    trackGA4('email_click', { location: 'page_cta' });
  }
  if (e.target.closest('.cat-card')) {
    var titleEl = e.target.closest('.cat-card').querySelector('.cat-card-title');
    trackGA4('category_browse', { category: titleEl ? titleEl.textContent : '' });
  }
  if (e.target.closest('.form-submit')) {
    trackGA4('whatsapp_click', { location: 'enquiry_form' });
  }
  if (e.target.closest('.btn-gold')) {
    trackGA4('commission_click', { location: 'page_cta' });
  }
  if (e.target.closest('#waCorporateLink')) {
    trackGA4('whatsapp_click', { location: 'corporate_cta' });
  }
});

// ── ACCESSIBILITY HELPERS ────────────────────────────────────────
function a11yAnnounce(msg) {
  document.querySelectorAll('#a11y-announce, [data-announce]').forEach(function(el) { el.textContent = ''; });
  // Picked when the text is set, not now: adding to the cart opens the cart
  // dialog in between, and the page's own region is unreadable behind it.
  setTimeout(function() {
    var el = announceRegion();
    if (el) el.textContent = msg;
  }, 50);
}

// An open modal dialog makes the rest of the page inert, and a screen reader
// reads nothing that changes there, so a dialog speaks through its own region.
function announceRegion() {
  var inDialog = document.querySelectorAll('dialog[open] [data-announce]');
  return inDialog.length ? inDialog[inDialog.length - 1] : document.getElementById('a11y-announce');
}

// ── NATIVE DIALOGS ──────────────────────────────────────────────
// The cart and the search open as real modal dialogs (showModal). The browser
// then makes the page behind inert, keeps focus inside, closes them on Escape,
// and puts focus back on whatever opened them, so none of that is coded here.
// What is: closing on a click outside where closedby="any" is missing (Safari),
// and the slide-out where the browser cannot animate a dialog leaving the top
// layer (Firefox and Safari have no `overlay` transition yet).
var _canTransitionDisplay;
function saTopLayerExit() {
  if (_canTransitionDisplay === undefined) {
    _canTransitionDisplay = false;
    if (window.CSS && CSS.supports && CSS.supports('overlay', 'auto') &&
        CSS.supports('transition-behavior', 'allow-discrete') && document.body) {
      // Firefox accepts allow-discrete without honouring it for display, so
      // probe the behaviour instead of trusting CSS.supports.
      var probe = document.createElement('div');
      probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
      document.body.appendChild(probe);
      getComputedStyle(probe).display;
      probe.style.display = 'none';
      _canTransitionDisplay = getComputedStyle(probe).display === 'block';
      probe.remove();
    }
  }
  return _canTransitionDisplay;
}

function saPrepareDialog(dialog) {
  dialog.setAttribute('closedby', 'any');
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    // Press and release both outside the box, so a text selection that ends on
    // the backdrop does not close it. The pointer position is tested rather than
    // the target: the dialog is also the target for its own padding.
    var pressedOutside = false;
    var outside = function(e) {
      var r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    dialog.addEventListener('pointerdown', function(e) { pressedOutside = outside(e); });
    dialog.addEventListener('pointerup', function(e) {
      if (pressedOutside && outside(e)) saCloseDialog(dialog);
      pressedOutside = false;
    });
  }
  // Escape and a click outside arrive as a cancel. Where the browser cannot
  // animate the close itself, take it over so the dialog still slides away.
  dialog.addEventListener('cancel', function(e) {
    if (saTopLayerExit()) return;
    e.preventDefault();
    saCloseDialog(dialog);
  });
}

function saOpenDialog(dialog) {
  if (!dialog) return;
  dialog.removeAttribute('data-closing');
  if (!dialog.open) dialog.showModal();
}

// `instant` is for a close that hands straight over to another overlay: the
// page has to stop being inert at once, not after the slide-out.
function saCloseDialog(dialog, instant) {
  if (!dialog || !dialog.open) return;
  if (instant || saTopLayerExit()) {
    dialog.removeAttribute('data-closing');
    dialog.close();
    return;
  }
  dialog.setAttribute('data-closing', '');
  var anims = dialog.getAnimations ? dialog.getAnimations() : [];
  var settled = anims.length
    ? Promise.race([
        Promise.allSettled(anims.map(function(a) { return a.finished; })),
        new Promise(function(r) { setTimeout(r, 1000); })
      ])
    : Promise.resolve();
  settled.then(function() {
    if (!dialog.hasAttribute('data-closing')) return; // opened again meanwhile
    dialog.removeAttribute('data-closing');
    dialog.close();
  });
}

function initA11y() {
  // Skip-to-content link - targets existing main id or falls back to 'main-content'
  var lang = pageLang();
  var main = document.querySelector('main');
  if (main && !main.id) main.id = 'main-content';
  if (main) main.setAttribute('tabindex', '-1');
  var mainId = (main && main.id) ? main.id : 'main-content';
  var skipText = (T_SITE[lang] && T_SITE[lang].skip_to_content) || 'Skip to main content';
  var skip = document.createElement('a');
  skip.href = '#' + mainId;
  skip.className = 'skip-to-content';
  skip.textContent = skipText;
  document.body.insertBefore(skip, document.body.firstChild);

  // Aria-live region for cart + dynamic announcements
  var live = document.createElement('div');
  live.id = 'a11y-announce';
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');
  live.className = 'sr-only';
  document.body.appendChild(live);

  // Every page's footer carries its own Accessibility Statement link. This
  // used to add one when it found none, but it matched only the bare relative
  // href, so the product pages (which link "/accessibility.html") got a second
  // copy pointing at a products/accessibility.html that does not exist.

  // Modal accessibility: focus trap + focus return (works on any page with #productModal)
  var modal = document.getElementById('productModal');
  if (modal) {
    var _lastFocus = null;

    new MutationObserver(function(mutations) {
      mutations.forEach(function(m) {
        if (m.attributeName !== 'class') return;
        if (modal.classList.contains('open')) {
          _lastFocus = document.activeElement;
          var firstBtn = modal.querySelector('button:not([disabled]), a[href]');
          if (firstBtn) firstBtn.focus();
        } else {
          if (_lastFocus) { _lastFocus.focus(); _lastFocus = null; }
        }
      });
    }).observe(modal, { attributes: true, attributeFilter: ['class'] });

    modal.addEventListener('keydown', function(e) {
      if (e.key !== 'Tab') return;
      var focusable = Array.from(modal.querySelectorAll(
        'button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )).filter(function(el) { return el.offsetParent !== null; });
      if (!focusable.length) return;
      var first = focusable[0];
      var last  = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
}

// ── PAGE PRELOADING ─────────────────────────────────────────────
// Chrome and Edge fetch a page in the background once the visitor rests on its
// link or starts to press it ("moderate"), so the next page opens at once.
// Firefox and Safari ignore the rules. Prefetch only downloads the HTML: it
// runs no script, so nothing is counted in GA4 and no cart is touched.
// Left out: the checkout and payment pages, links with a query string (quote
// and share links, ?ref= tracking), same-page anchors, new-tab links and
// downloads. Built here rather than in each page so the 400-odd pages need
// no new markup.
function initSpeculationRules() {
  if (typeof HTMLScriptElement === 'undefined' || !HTMLScriptElement.supports ||
      !HTMLScriptElement.supports('speculationrules')) return;
  var skip = [
    'a[href^="#"]', 'a[href*="?"]', 'a[target="_blank"]', 'a[download]', 'a[rel~="nofollow"]',
    'a[href*="checkout.html"]', 'a[href*="payment-"]', 'a[href*="quote.html"]', 'a[href*="share.html"]'
  ].join(', ');
  var rules = document.createElement('script');
  rules.type = 'speculationrules';
  rules.textContent = JSON.stringify({
    prefetch: [{
      where: { and: [{ href_matches: '/*' }, { not: { selector_matches: skip } }] },
      eagerness: 'moderate'
    }]
  });
  document.head.appendChild(rules);
}

// ── INIT ────────────────────────────────────────────────────────
// The launch strike-through used to be bolted on here, by re-pointing each
// page's own formatPrice/formatPriceModal at a wrapper before the first render.
// That indirection is gone: the pages now delegate to formatMoney, which renders
// the promotion itself, in whichever currency is active. One less layer, and one
// less thing that has to run in the right order.

function initLaunchBanner() {
  if (!launchActive()) return;
  if (document.getElementById('launchBanner')) return;
  var d = T_SITE[currentLang] || T_SITE.en;
  var bar = document.createElement('div');
  bar.className = 'launch-banner';
  bar.id = 'launchBanner';
  bar.setAttribute('role', 'note');
  bar.innerHTML =
    '<span class="launch-banner-flag" data-t="launch_banner_pre">' + d.launch_banner_pre + '</span>' +
    '<span class="launch-banner-text" data-t="launch_banner_text">' + d.launch_banner_text + '</span>';
  document.body.insertBefore(bar, document.body.firstChild);
}

// While the ShoppingIL sale runs, the announcement bar carries the offer and
// ShoppingIL's 2026 logo, which their terms require on participating sites on
// the event days. Nothing about the sale shows before it starts. The logo keeps
// its own white background and sits at the left edge in both languages, as the
// media kit asks; the bar's usual text comes back when the window closes.
function refreshShoppingilBar() {
  var on = shoppingilSaleActive();
  document.querySelectorAll('.shipping-banner').forEach(function(bar) {
    if (on === bar.classList.contains('shoppingil-bar')) return;
    if (on) {
      bar._saIdle = { html: bar.innerHTML, t: bar.getAttribute('data-t') };
      bar.removeAttribute('data-t');
      bar.classList.add('shoppingil-bar');
      bar.innerHTML =
        '<img class="shoppingil-logo" src="/img/shoppingil-2026-logo-line.svg" width="218" height="44" alt="ShoppingIL by Google">' +
        '<span class="shoppingil-text" data-t="shoppingil_bar"></span>';
      bar.lastChild.textContent = (T_SITE[currentLang] || T_SITE.en).shoppingil_bar;
    } else if (bar._saIdle) {
      bar.classList.remove('shoppingil-bar');
      bar.innerHTML = bar._saIdle.html;
      if (bar._saIdle.t) bar.setAttribute('data-t', bar._saIdle.t);
      delete bar._saIdle;
    }
  });
}

// Inside the Passover window the bar carries the order-by notice (see
// passoverNoticeKey). Only its data-t key changes, so setLang translates it
// like any other text; a running ShoppingIL sale keeps the bar.
function refreshPassoverBar() {
  var want = passoverNoticeKey() || 'shipping_banner';
  document.querySelectorAll('.shipping-banner').forEach(function(bar) {
    if (bar.classList.contains('shoppingil-bar') || bar.getAttribute('data-t') === want) return;
    bar.setAttribute('data-t', want);
    bar.textContent = (T_SITE[currentLang] || T_SITE.en)[want];
  });
}

document.addEventListener('DOMContentLoaded', function() {
  // Retired: currency preference is now stamped with its language instead.
  try { localStorage.removeItem('sa_cur_explicit'); } catch (e) {}
  initConsent();
  initA11y();
  initSpeculationRules();
  initLaunchBanner();
  function refreshHanukkahSale() {
    refreshHanukkahOffers();
    document.querySelectorAll('[data-hanukkah-sale]').forEach(function(el) {
      el.hidden = !hanukkahSaleActive();
    });
  }
  refreshHanukkahSale();
  refreshShoppingilBar();
  refreshShoppingilOffers();
  refreshPassoverBar();
  function saleState() { return hanukkahSaleActive() + '|' + shoppingilSaleActive() + '|' + passoverNoticeKey(); }
  var wasSaleState = saleState();
  setInterval(function() {
    var state = saleState();
    if (state === wasSaleState) return;
    wasSaleState = state;
    refreshHanukkahSale();
    refreshShoppingilBar();
    refreshShoppingilOffers();
    refreshPassoverBar();
    // Re-render open product, cart and checkout views at the expiry boundary.
    setLang(currentLang);
    document.dispatchEvent(new CustomEvent('sa:cart-change'));
  }, 1000);
  initMobileShopGroups();
  var lang = pageLang();
  // setLang picks the currency too, honouring an explicit earlier choice. It is
  // no longer read straight from localStorage here: that ignored the language
  // and left a Hebrew page quoting dollars.
  setLang(lang);
  loadUsdRate();

  // Hash-based product anchor open (22.5)
  if (typeof PRODUCTS !== 'undefined' && typeof openModal === 'function' && location.hash) {
    var _hId  = location.hash.slice(1);
    var _hIdx = PRODUCTS.findIndex(function(p) { return p.id === _hId; });
    if (_hIdx >= 0) {
      var _hCard = document.getElementById(_hId);
      if (_hCard) _hCard.scrollIntoView({ block: 'center' });
      openModal(_hIdx);
    }
  }

  // Sync WA links to WA_NUMBER, in the page language. This runs after setLang(),
  // so a fixed English text here would undo its Hebrew on every /he/ page.
  var waText = T_SITE[currentLang] || T_SITE.en;
  var waFloating = document.getElementById('floatingWa');
  if (waFloating) waFloating.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(waText.wa_msg_question);
  var waDirect = document.getElementById('waDirectLink');
  if (waDirect) waDirect.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(waText.wa_msg_glass_art);
  var waCorp = document.getElementById('waCorporateLink');
  if (waCorp) waCorp.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(waText.wa_msg_corporate);
});

// A random order for these product ids, kept for the rest of the visit (per
// tab). A card click leaves for the product's page, and coming Back must find
// every card where it was, even when the browser reloads the shop page instead
// of restoring it from memory.
function rememberedOrder(ids) {
  var key = 'sa_order:' + location.pathname + ':' + ids.slice().sort().join(',');
  try {
    var saved = JSON.parse(sessionStorage.getItem(key));
    if (Array.isArray(saved) && saved.length === ids.length &&
        saved.every(function(id) { return ids.indexOf(id) >= 0; })) return saved;
  } catch (e) {}
  var order = ids.slice();
  for (var i = order.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var current = order[i];
    order[i] = order[j];
    order[j] = current;
  }
  try { sessionStorage.setItem(key, JSON.stringify(order)); } catch (e) {}
  return order;
}

// Return product/index pairs in a random order. Category pages cache the
// result for the lifetime of the page so language and currency changes do not
// make products jump around while someone is browsing.
function shuffledProductEntries(products) {
  var ids = products.map(function(product) { return product.id; });
  return rememberedOrder(ids).map(function(id) {
    var index = ids.indexOf(id);
    return { p: products[index], idx: index };
  });
}

// ── SITE SEARCH ─────────────────────────────────────────────────
// A magnifier in the header opens a search window over the whole catalogue,
// with price ranges so it also answers "a gift under $200". The catalogue is
// data/products.json, fetched the first time the window opens and not before,
// so pages that never search pay nothing for it. Results link to each
// product's own page. Products with no page are left out: the ones held back
// until they have a photo, or retired ("active": false).
var _searchProducts = null;
var _searchPrice = '';

var SEARCH_CATEGORIES = {
  'hanukkah-menorahs': 'cat9_title', 'kiddush-cups': 'cat3_title', 'candlesticks': 'cat1_title',
  'shofars': 'cat7_title', 'trays-bowls': 'cat4_title', 'havdalah-sets': 'cat8_title', 'mezuzahs': 'cat6_title',
  'horn-goblets': 'cat2_title'
};

var SEARCH_TEXT = {
  en: { open: 'Search the shop', title: 'Search the shop', placeholder: 'Menorah, blue, Kiddush cup...', close: 'Close search',
        price: 'Price', any: 'Any price', under: 'Under ', over: 'Over ', from: 'from ',
        hint: 'Type a product, color or collection, or pick a price range.',
        none: 'Nothing matches that. Try a shorter word, or ask us on WhatsApp.',
        loading: 'Loading the catalogue...', failed: 'The catalogue did not load. Please try again.',
        count: ' pieces', more: 'Showing the first 30. Add a word to narrow it down.' },
  he: { open: 'חיפוש בחנות', title: 'חיפוש בחנות', placeholder: 'חנוכיה, כחול, כוס קידוש...', close: 'סגירת החיפוש',
        price: 'מחיר', any: 'כל מחיר', under: 'עד ', over: 'מעל ', from: 'החל מ-',
        hint: 'הקלידו מוצר, צבע או קולקציה, או בחרו טווח מחירים.',
        none: 'לא נמצאו תוצאות. נסו מילה קצרה יותר, או כתבו לנו בוואטסאפ.',
        loading: 'טוען את הקטלוג...', failed: 'הקטלוג לא נטען. נסו שוב.',
        count: ' פריטים', more: 'מוצגים 30 הראשונים. הוסיפו מילה כדי לצמצם.' }
};

function searchText() { return SEARCH_TEXT[currentLang === 'he' ? 'he' : 'en']; }

// Round figures in the currency the page is quoting, so the ranges read as a
// shopper would say them in either one.
function searchPriceRanges() {
  var usd = activeCurrency() === 'USD';
  var sym = usd ? '$' : '₪';
  var a = usd ? 200 : 600, b = usd ? 400 : 1200;
  var fmt = function(n) { return sym + n.toLocaleString('en-US'); };
  var t = searchText();
  return [
    { key: '', label: t.any, min: 0, max: Infinity },
    { key: 'low', label: t.under + fmt(a), min: 0, max: a },
    // ltr: in a Hebrew page the bidi algorithm would otherwise print the range
    // back to front, as the card measurements once did.
    { key: 'mid', label: fmt(a) + ' - ' + fmt(b), min: a, max: b, ltr: true },
    { key: 'high', label: t.over + fmt(b), min: b, max: Infinity }
  ];
}

function searchPriceOf(product) {
  return priceParts(product.price_ils, 0, activeCurrency(), product.id).sale;
}

function initSiteSearch() {
  var nav = document.querySelector('nav');
  if (!nav || document.getElementById('search-icon-btn')) return;
  var btn = document.createElement('button');
  btn.id = 'search-icon-btn';
  btn.type = 'button';
  btn.className = 'search-icon-btn';
  btn.setAttribute('aria-label', searchText().open);
  btn.onclick = openSiteSearch;
  btn.innerHTML = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>';
  var before = document.getElementById('cart-icon-btn') || document.getElementById('hamburger');
  if (before) nav.insertBefore(btn, before); else nav.appendChild(btn);
}

function openSiteSearch() {
  var t = searchText();
  var box = document.getElementById('siteSearch');
  if (!box) {
    // The dialog is the white panel itself, so a click anywhere outside it is
    // a click on the backdrop.
    box = document.createElement('dialog');
    box.id = 'siteSearch';
    box.className = 'site-search';
    saPrepareDialog(box);
    document.body.appendChild(box);
  }
  box.setAttribute('aria-label', t.title);
  box.setAttribute('dir', currentLang === 'he' ? 'rtl' : 'ltr');
  box.innerHTML =
    '<search class="site-search-top"><input type="search" id="siteSearchInput" class="site-search-input" autocomplete="off" ' +
    'autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" autofocus ' +
    'placeholder="' + escapeHtml(t.placeholder) + '" aria-label="' + escapeHtml(t.title) + '" oninput="renderSiteSearch()" />' +
    '<button type="button" class="site-search-close" aria-label="' + escapeHtml(t.close) + '" onclick="closeSiteSearch()">&times;</button></search>' +
    '<div class="site-search-prices" id="siteSearchPrices" role="group" aria-label="' + escapeHtml(t.price) + '"></div>' +
    '<p class="site-search-status" id="siteSearchStatus" aria-live="polite"></p>' +
    '<ul class="site-search-results" id="siteSearchResults" role="list"></ul>';
  saOpenDialog(box);
  renderSiteSearch();
  if (_searchProducts) return;
  document.getElementById('siteSearchStatus').textContent = t.loading;
  fetch('/data/products.json')
    .then(function(r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function(list) {
      _searchProducts = list.filter(function(p) {
        return p.active !== false && SEARCH_CATEGORIES[p.category] && p.price_ils && p.photos && p.photos.length;
      });
      renderSiteSearch();
    })
    .catch(function() {
      var status = document.getElementById('siteSearchStatus');
      if (status) status.textContent = searchText().failed;
    });
}

function closeSiteSearch() {
  saCloseDialog(document.getElementById('siteSearch'));
}

function setSearchPrice(key) {
  _searchPrice = key;
  renderSiteSearch();
}

function renderSiteSearch() {
  var input = document.getElementById('siteSearchInput');
  var listEl = document.getElementById('siteSearchResults');
  var status = document.getElementById('siteSearchStatus');
  var prices = document.getElementById('siteSearchPrices');
  if (!input || !listEl) return;
  var t = searchText();
  var he = currentLang === 'he';
  var ranges = searchPriceRanges();
  prices.innerHTML = ranges.map(function(r) {
    var on = r.key === _searchPrice;
    return '<button type="button" class="cat-switch-item' + (on ? ' active' : '') + '" aria-pressed="' + (on ? 'true' : 'false') +
      '" onclick="setSearchPrice(\'' + r.key + '\')">' + (r.ltr ? '<bdi dir="ltr">' + escapeHtml(r.label) + '</bdi>' : escapeHtml(r.label)) + '</button>';
  }).join('');
  if (!_searchProducts) return;
  var words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  var range = ranges.filter(function(r) { return r.key === _searchPrice; })[0] || ranges[0];
  if (!words.length && !range.key) {
    listEl.replaceChildren();
    status.textContent = t.hint;
    return;
  }
  var found = _searchProducts.filter(function(p) {
    var price = searchPriceOf(p);
    if (price < range.min || price >= range.max) return false;
    if (!words.length) return true;
    var catKey = SEARCH_CATEGORIES[p.category];
    var hay = [p.name_en, p.name_he, p.description_en, p.description_he, p.color_en, p.color_he, p.sku,
      T_SITE.en[catKey], T_SITE.he[catKey]].join(' ').toLowerCase();
    return words.every(function(w) { return hay.indexOf(w) > -1; });
  }).sort(function(a, b) { return searchPriceOf(a) - searchPriceOf(b); });
  if (!found.length) {
    listEl.replaceChildren();
    status.textContent = t.none;
    return;
  }
  status.textContent = found.length + t.count + (found.length > 30 ? '. ' + t.more : '');
  listEl.innerHTML = found.slice(0, 30).map(function(p) {
    var name = he ? p.name_he : p.name_en;
    return '<li><a class="site-search-item" href="' + productPageUrl(p) + '">' +
      '<img src="' + CDN + '/w_160,h_160,c_pad,b_white,q_auto,f_auto/' + p.photos[0] + '.jpg" alt="" width="64" height="64" loading="lazy" />' +
      '<span class="site-search-name">' + escapeHtml(name) + '</span>' +
      '<span class="site-search-price">' + (p.category === 'shofars' ? escapeHtml(t.from) : '') +
      formatMoney(p.price_ils, 0, null, p.id) + '</span></a></li>';
  }).join('');
}

document.addEventListener('DOMContentLoaded', initSiteSearch);
