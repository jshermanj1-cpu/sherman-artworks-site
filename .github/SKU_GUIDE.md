# Sherman Art Works SKU Guide

This file is the source of truth for assigning Sherman Art Works stock keeping units (SKUs).
SKUs identify products for orders, the cart, WhatsApp messages, structured data, and product feeds.
They do not replace product IDs, URL anchors, or Google Merchant Center item IDs.

## Format

Use:

```text
SAW-{CATEGORY}-{PRODUCT NUMBER}-{SIZE}
```

Examples:

- Single-configuration product: `SAW-HG-001`
- Sized candlestick: `SAW-CS-004-S`
- Sized shofar: `SAW-SH-001-XS`
- Mini custom kudu shofar: `SAW-SH-022-MINI`

The size suffix is present only when the customer selects a size. Never add `STD`, `ONE`, or a
similar suffix to a product with one sellable configuration.

## Category codes

| Category | Code | Next unassigned number |
|---|---:|---:|
| Candlesticks | `CS` | `061` |
| Horns & Horn Goblets | `HG` | `019` |
| Kiddush Cups | `KC` | `039` |
| Trays & Bowls | `TB` | `016` |
| Mezuzahs | `MZ` | `005` |
| Shofars | `SH` | `023` |
| Havdalah Sets | `HS` | `010` |
| Hanukkah Menorahs | `HN` | `049` |

The next-number column is a convenience, not the authority. Before assigning a SKU, scan this file
and `data/products.json` for the highest number already used in the category, then add one.

## Rules

1. Start every SKU with `SAW`.
2. Use the category code from the table above.
3. Use a three-digit product number, starting at `001` within each category.
4. Give every design one permanent base SKU.
5. For every product with a `sizes` array, give every sellable size its own SKU by appending the
   uppercase size label. This applies to every category, including candlesticks and shofars.
6. A product without selectable sizes uses its base SKU as its sellable SKU.
7. Reuse the same SKU when a product is cross-listed on more than one page.
8. Never encode a product name, color, price, page, or position into the SKU.
9. Never renumber or reuse an issued SKU, including after a product is discontinued.
10. Keep the existing product `id`, URL anchor, and merchant-feed `<g:id>` unchanged.
11. Before saving, verify that every base and variant SKU is unique across the entire catalog.

## Data model

Store the base SKU on the product:

```json
{
  "id": "lion-of-judah-goblet",
  "sku": "SAW-HG-002"
}
```

For a sized product, also store the explicit sellable SKU on every size:

```json
{
  "id": "white-silver-plated-glass-candlesticks",
  "sku": "SAW-CS-004",
  "sizes": [
    {
      "label": "S",
      "sku": "SAW-CS-004-S"
    },
    {
      "label": "M",
      "sku": "SAW-CS-004-M"
    },
    {
      "label": "L",
      "sku": "SAW-CS-004-L"
    }
  ]
}
```

The top-level SKU groups the design. The size SKU identifies the exact configuration ordered.
Page code that uses shared size ladders may derive the variant SKU from the product's base SKU and
the selected size label, but `data/products.json` must store each variant SKU explicitly.

## Where a SKU must appear

When a product is added or migrated, keep the SKU synchronized in:

1. The product object on its category page or `js/shofar-products.js`
2. `data/products.json`
3. Product JSON-LD (`sku`)
4. Cart line items and checkout
5. WhatsApp order messages
6. `merchant-feed.xml` as `<g:mpn>` while preserving the existing `<g:id>`
7. Any internal order or inventory tracker

The SKU is not required in `llms.txt` or `sitemap.xml`.

## Assignment procedure

1. Determine the product's real catalog category and category code.
2. Search this file and `data/products.json` for `SAW-{CODE}-`.
3. Find the highest base product number already issued in that category.
4. Assign the next number, padded to three digits.
5. Add the base SKU to the product.
6. If the product has sizes, add a variant SKU for every size label, regardless of category.
7. Search the repository for the full proposed SKU and confirm it occurs only where expected.
8. Regenerate derived catalog and merchant-feed files.
9. Verify that all SKUs are present, nonblank, and unique before deployment.
10. Update this guide's assignment table and next-number table in the same change.

## Initial assignments

These assignments are based on the `main` catalog on 2026-07-28: 65 products and 202 sellable
configurations. They are permanent once migrated into the product data.

### Candlesticks (`CS`)

| Base SKU | Product ID | Product | Size suffixes |
|---|---|---|---|
| `SAW-CS-001` | `glass-circle-candlesticks` | Glass Circle Candlesticks | None |
| `SAW-CS-002` | `gold-colorful-glass-candlesticks` | Gold Colorful Glass Candlesticks | None |
| `SAW-CS-003` | `burgundy-glass-candlesticks` | Burgundy Glass Candlesticks | None |
| `SAW-CS-004` | `white-silver-plated-glass-candlesticks` | White 925 Silver-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-005` | `red-silver-plated-glass-candlesticks` | Red 925 Silver-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-006` | `blue-silver-plated-glass-candlesticks` | Blue 925 Silver-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-007` | `green-silver-plated-glass-candlesticks` | Green 925 Silver-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-008` | `black-silver-plated-glass-candlesticks` | Black 925 Silver-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-009` | `blue-green-silver-plated-glass-candlesticks` | Blue-Green 925 Silver-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-010` | `earth-silver-plated-glass-candlesticks` | Earth 925 Silver-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-011` | `black-white-stripes-candlesticks` | Silver-Tone Black and White Stripes Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-012` | `gold-red-stripes-candlesticks` | Gold-Tone Gold and Red Stripes Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-013` | `green-dots-candlesticks` | Gold-Tone Green Dots Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-014` | `black-white-dots-candlesticks` | Silver-Tone Black and White Dots Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-015` | `white-glass-candlesticks` | White Glass Candlesticks | None |
| `SAW-CS-016` | `clear-round-glass-candlesticks` | Clear Round Glass Candlesticks | None |
| `SAW-CS-017` | `clear-rectangular-glass-candlesticks` | Clear Rectangular Glass Candlesticks | None |
| `SAW-CS-018` | `blue-gold-plated-glass-candlesticks` | Blue Gold-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-019` | `blue-green-gold-plated-glass-candlesticks` | Blue-Green Gold-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-020` | `red-gold-plated-glass-candlesticks` | Red Gold-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-021` | `orange-gold-plated-glass-candlesticks` | Orange Gold-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-022` | `earth-gold-plated-glass-candlesticks` | Earth Gold-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-023` | `black-gold-plated-glass-candlesticks` | Black Gold-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-024` | `green-gold-plated-glass-candlesticks` | Green Gold-Plated Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-025` | `double-sided-white-blue-glass-candlesticks` | Silver-Tone White and Blue Double-Sided Glass Candlesticks | None |
| `SAW-CS-026` | `double-sided-terracotta-silver-candlesticks` | Silver-Tone Terracotta Double-Sided Glass Candlesticks | None |
| `SAW-CS-027` | `double-sided-pearl-white-silver-candlesticks` | Silver-Tone Pearl White Double-Sided Glass Candlesticks | None |
| `SAW-CS-028` | `double-sided-dark-turquoise-silver-candlesticks` | Silver-Tone Dark Turquoise Double-Sided Glass Candlesticks | None |
| `SAW-CS-029` | `double-sided-blue-silver-candlesticks` | Silver-Tone Blue Double-Sided Glass Candlesticks | None |
| `SAW-CS-030` | `double-sided-white-blue-gold-candlesticks` | Gold-Tone White and Blue Double-Sided Glass Candlesticks | None |
| `SAW-CS-031` | `double-sided-terracotta-gold-candlesticks` | Gold-Tone Terracotta Double-Sided Glass Candlesticks | None |
| `SAW-CS-032` | `double-sided-pearl-white-gold-candlesticks` | Gold-Tone Pearl White Double-Sided Glass Candlesticks | None |
| `SAW-CS-033` | `double-sided-dark-turquoise-gold-candlesticks` | Gold-Tone Dark Turquoise Double-Sided Glass Candlesticks | None |
| `SAW-CS-034` | `double-sided-blue-gold-candlesticks` | Gold-Tone Blue Double-Sided Glass Candlesticks | None |
| `SAW-CS-035` | `thin-black-white-stripes-gold-candlesticks` | Gold-Tone Black and White Stripes Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-036` | `thin-gold-red-stripes-silver-candlesticks` | Silver-Tone Gold and Red Stripes Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-037` | `thin-green-dots-silver-candlesticks` | Silver-Tone Green Dots Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-038` | `thin-black-white-dots-gold-candlesticks` | Gold-Tone Black and White Dots Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-039` | `thin-amber-gold-candlesticks` | Gold-Tone Amber Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-040` | `thin-amber-silver-candlesticks` | Silver-Tone Amber Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-041` | `thin-brown-gold-candlesticks` | Gold-Tone Brown Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-042` | `thin-brown-silver-candlesticks` | Silver-Tone Brown Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-043` | `thin-gold-red-gold-candlesticks` | Gold-Tone Gold and Red Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-044` | `thin-gold-red-silver-candlesticks` | Silver-Tone Gold and Red Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-045` | `thin-light-green-silver-candlesticks` | Silver-Tone Light Green Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-046` | `thin-light-green-gold-candlesticks` | Gold-Tone Light Green Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-047` | `thin-turquoise-silver-candlesticks` | Silver-Tone Turquoise Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-048` | `thin-turquoise-gold-candlesticks` | Gold-Tone Turquoise Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-049` | `thin-turquoise-green-gold-candlesticks` | Gold-Tone Turquoise Green Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-050` | `thin-turquoise-green-silver-candlesticks` | Silver-Tone Turquoise Green Thin Glass Candlesticks | `-S`, `-M`, `-L` |
| `SAW-CS-051` | `double-sided-red-gold-candlesticks` | Gold-Tone Red Double-Sided Glass Candlesticks | None |
| `SAW-CS-052` | `double-sided-red-silver-candlesticks` | Silver-Tone Red Double-Sided Glass Candlesticks | None |
| `SAW-CS-053` | `double-sided-multicolor-gold-candlesticks` | Gold-Tone Multicolor Double-Sided Glass Candlesticks | None |
| `SAW-CS-054` | `double-sided-multicolor-silver-candlesticks` | Silver-Tone Multicolor Double-Sided Glass Candlesticks | None |
| `SAW-CS-055` | `double-sided-clear-black-silver-candlesticks` | Silver-Tone Clear and Black Double-Sided Glass Candlesticks | None |
| `SAW-CS-056` | `double-sided-clear-black-gold-candlesticks` | Gold-Tone Clear and Black Double-Sided Glass Candlesticks | None |
| `SAW-CS-057` | `double-sided-clear-silver-candlesticks` | Silver-Tone Clear Double-Sided Glass Candlesticks | None |
| `SAW-CS-058` | `double-sided-clear-gold-candlesticks` | Gold-Tone Clear Double-Sided Glass Candlesticks | None |
| `SAW-CS-059` | `double-sided-brushstroke-silver-candlesticks` | Silver-Tone Blue and White Brushstroke Double-Sided Glass Candlesticks | None |
| `SAW-CS-060` | `double-sided-brushstroke-gold-candlesticks` | Gold-Tone Blue and White Brushstroke Double-Sided Glass Candlesticks | None |

### Horns & Horn Goblets (`HG`)

The three original pieces were retired on 2026-12-02 when the collection was relaunched as Horns & Horn Goblets. They stay in `data/products.json` with `"active": false`, so their SKUs remain on record and are never reused (rule 9); new pieces start at `SAW-HG-004`.

| Base SKU | Product ID | Product | Size suffixes |
|---|---|---|---|
| `SAW-HG-001` | `jerusalem-wine-horn` | Jerusalem Wine Horn (retired 2026-12-02) | None |
| `SAW-HG-002` | `lion-of-judah-goblet` | Lion of Judah Goblet (retired 2026-12-02) | None |
| `SAW-HG-003` | `menorah-goblet` | Menorah Goblet (retired 2026-12-02) | None |
| `SAW-HG-004` | `lion-of-judah-horn-goblet` | 925 Silver-Plated Horn Goblet - Lion of Judah | None |
| `SAW-HG-005` | `menorah-horn-goblet` | 925 Silver-Plated Horn Goblet - Menorah | None |
| `SAW-HG-006` | `jerusalem-horn-goblet` | 925 Silver-Plated Horn Goblet - Jerusalem | None |
| `SAW-HG-007` | `black-stone-wine-horn` | 925 Silver-Plated Wine Horn - Black Stone | None |
| `SAW-HG-008` | `blue-stone-wine-horn` | 925 Silver-Plated Wine Horn - Blue Stone | None |
| `SAW-HG-009` | `grapes-wine-horn` | 925 Silver-Plated Wine Horn - Grapes | None |
| `SAW-HG-010` | `im-eshkachech-wine-horn` | 925 Silver-Plated Wine Horn - Im Eshkachech Yerushalayim | None |
| `SAW-HG-011` | `lion-and-jerusalem-wine-horn` | 925 Silver-Plated Wine Horn - Lion and Jerusalem | None |
| `SAW-HG-012` | `jerusalem-letters-wine-horn` | 925 Silver-Plated Wine Horn - Jerusalem | None |
| `SAW-HG-013` | `jerusalem-crown-wine-horn` | 925 Silver-Plated Wine Horn - Jerusalem Crown | None |
| `SAW-HG-014` | `lion-and-star-of-david-wine-horn` | 925 Silver-Plated Wine Horn - Lion and Star of David | None |
| `SAW-HG-015` | `star-of-david-wine-horn` | 925 Silver-Plated Wine Horn - Star of David | None |
| `SAW-HG-016` | `menorah-wine-horn` | 925 Silver-Plated Wine Horn - Menorah | None |
| `SAW-HG-017` | `red-stones-wine-horn` | 925 Silver-Plated Wine Horn - Red Stones | None |
| `SAW-HG-018` | `personalised-wine-horn` | 925 Silver-Plated Wine Horn - Your Name or Phrase | None |

### Kiddush Cups (`KC`)

| Base SKU | Product ID | Product | Size suffixes |
|---|---|---|---|
| `SAW-KC-001` | `tall-blue-glass-cup` | Tall Blue Glass Cup | None |
| `SAW-KC-002` | `tall-colorful-glass-cup` | Tall Colorful Glass Cup | None |
| `SAW-KC-003` | `tall-red-glass-cup` | Tall Red Glass Cup | None |
| `SAW-KC-004` | `low-white-glass-cup` | Low White Glass Cup | None |
| `SAW-KC-005` | `low-colorful-glass-cup` | Low Colorful Glass Cup | None |
| `SAW-KC-006` | `ceramic-kiddush-cup` | Ceramic Kiddush Cup | None |
| `SAW-KC-007` | `colorful-glass-cup-and-plate` | Colorful Glass Cup and Plate | None |
| `SAW-KC-008` | `kiddush-cup-plate` | Kiddush Cup Plate | None |
| `SAW-KC-009` | `blue-green-tall-glass-cup` | Blue-Green Tall Glass Cup | None |
| `SAW-KC-010` | `blue-tall-glass-cup` | Blue Tall Glass Cup | None |
| `SAW-KC-011` | `colorful-tall-glass-cup` | Colorful Tall Glass Cup | None |
| `SAW-KC-012` | `red-tall-glass-cup` | Red Tall Glass Cup | None |
| `SAW-KC-013` | `vibrant-red-glass-tall-cup` | Vibrant Red Glass Tall Cup | None |
| `SAW-KC-014` | `orange-glass-cup` | Orange Glass Cup | None |
| `SAW-KC-015` | `white-glass-cup` | White Glass Cup | None |
| `SAW-KC-016` | `blue-bore-pri-hagefen-tall-glass-cup` | Blue Bore Pri Hagefen Tall Glass Cup | None |
| `SAW-KC-017` | `blue-kiddush-cup-plate` | Blue Kiddush Cup Plate | None |
| `SAW-KC-018` | `white-kiddush-cup-plate` | White Kiddush Cup Plate | None |
| `SAW-KC-019` | `blue-green-kiddush-cup-plate` | Blue-Green Kiddush Cup Plate | None |
| `SAW-KC-020` | `red-kiddush-cup-plate` | Red Kiddush Cup Plate | None |
| `SAW-KC-021` | `gold-plated-blue-tall-glass-cup` | Gold-Plated Tall Blue Glass Kiddush Cup | None |
| `SAW-KC-022` | `gold-plated-black-tall-glass-cup` | Gold-Plated Tall Black Glass Kiddush Cup | None |
| `SAW-KC-023` | `gold-plated-blue-green-tall-glass-cup` | Gold-Plated Tall Blue-Green Glass Kiddush Cup | None |
| `SAW-KC-024` | `gold-plated-colorful-tall-glass-cup` | Gold-Plated Tall Colorful Glass Kiddush Cup | None |
| `SAW-KC-025` | `gold-plated-orange-glass-cup` | Gold-Plated Orange Glass Kiddush Cup | None |
| `SAW-KC-026` | `gold-plated-vibrant-red-tall-glass-cup` | Gold-Plated Tall Vibrant Red Glass Kiddush Cup | None |
| `SAW-KC-027` | `gold-plated-red-tall-glass-cup` | Gold-Plated Tall Red Glass Kiddush Cup | None |
| `SAW-KC-028` | `gold-plated-orange-tall-glass-cup` | Gold-Plated Tall Orange Glass Kiddush Cup | None |
| `SAW-KC-029` | `gold-plated-black-bore-pri-hagefen-tall-glass-cup` | Gold-Plated Tall Black Glass Kiddush Cup with Bore Pri Hagefen | None |
| `SAW-KC-030` | `gold-plated-blue-bore-pri-hagefen-tall-glass-cup` | Gold-Plated Tall Blue Glass Kiddush Cup with Bore Pri Hagefen | None |
| `SAW-KC-031` | `gold-plated-blue-kiddush-cup-plate` | Gold-Plated Blue Kiddush Cup Plate | None |
| `SAW-KC-032` | `gold-plated-red-kiddush-cup-plate` | Gold-Plated Red Kiddush Cup Plate | None |
| `SAW-KC-033` | `gold-plated-orange-kiddush-cup-plate` | Gold-Plated Orange Kiddush Cup Plate | None |
| `SAW-KC-034` | `gold-plated-black-kiddush-cup-plate` | Gold-Plated Black Kiddush Cup Plate | None |
| `SAW-KC-035` | `orange-tall-glass-cup` | 925 Silver-Plated Tall Orange Glass Kiddush Cup | None |
| `SAW-KC-036` | `white-curved-tall-glass-cup` | 925 Silver-Plated Tall Curved White Glass Kiddush Cup | None |
| `SAW-KC-037` | `gold-plated-white-kiddush-cup-plate` | Gold-Plated White Kiddush Cup Plate | None |
| `SAW-KC-038` | `gold-plated-blue-green-kiddush-cup-plate` | Gold-Plated Blue-Green Kiddush Cup Plate | None |

### Trays & Bowls (`TB`)

| Base SKU | Product ID | Product | Size suffixes |
|---|---|---|---|
| `SAW-TB-001` | `glass-decorative-bowl` | Glass Decorative Bowl | None |
| `SAW-TB-002` | `white-silver-plated-glass-tray` | White 925 Silver-Plated Glass Tray | `-STANDARD`, `-LARGE` |
| `SAW-TB-003` | `red-silver-plated-glass-tray` | Red 925 Silver-Plated Glass Tray | `-STANDARD`, `-LARGE` |
| `SAW-TB-004` | `blue-silver-plated-glass-tray` | Blue 925 Silver-Plated Glass Tray | `-STANDARD`, `-LARGE` |
| `SAW-TB-005` | `green-silver-plated-glass-tray` | Green 925 Silver-Plated Glass Tray | `-STANDARD`, `-LARGE` |
| `SAW-TB-006` | `black-silver-plated-glass-tray` | Black 925 Silver-Plated Glass Tray | `-STANDARD`, `-LARGE` |
| `SAW-TB-007` | `blue-green-silver-plated-glass-tray` | Blue-Green 925 Silver-Plated Glass Tray | `-STANDARD`, `-LARGE` |
| `SAW-TB-009` | `blue-gold-plated-glass-tray` | Blue Gold-Plated Glass Tray | `-STANDARD`, `-LARGE` |
| `SAW-TB-010` | `blue-green-gold-plated-glass-tray` | Blue-Green Gold-Plated Glass Tray | `-STANDARD`, `-LARGE` |
| `SAW-TB-011` | `red-gold-plated-glass-tray` | Red Gold-Plated Glass Tray | `-STANDARD`, `-LARGE` |
| `SAW-TB-012` | `orange-gold-plated-glass-tray` | Orange Gold-Plated Glass Tray | None |
| `SAW-TB-013` | `earth-gold-plated-glass-tray` | Earth Gold-Plated Glass Tray | `-STANDARD`, `-LARGE` |
| `SAW-TB-014` | `black-gold-plated-glass-tray` | Black Gold-Plated Glass Tray | `-STANDARD`, `-LARGE` |
| `SAW-TB-015` | `green-gold-plated-glass-tray` | Green Gold-Plated Glass Tray | `-STANDARD`, `-LARGE` |

### Mezuzahs (`MZ`)

| Base SKU | Product ID | Product | Size suffixes |
|---|---|---|---|
| `SAW-MZ-001` | `oryx-mezuzah` | Oryx Mezuzah | None |
| `SAW-MZ-002` | `ram-mezuzah` | Ram Mezuzah | None |
| `SAW-MZ-003` | `kudu-mezuzah` | Kudu Mezuzah | None |
| `SAW-MZ-004` | `clear-glass-mezuzah` | Clear Glass Mezuzah | None |

### Shofars (`SH`)

| Base SKU | Product ID | Product | Size suffixes |
|---|---|---|---|
| `SAW-SH-001` | `custom-shofar` | Custom Ram's Horn Shofar, Symbol & Text | `-XS`, `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-002` | `kudu-hoshen-stones` | Kudu Shofar - Hoshen Stones | `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-003` | `kudu-jerusalem-lions` | Kudu Shofar - Jerusalem Lions | `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-004` | `kudu-jerusalem-lions-menorah` | Kudu Shofar - Jerusalem Lions with Menorah | `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-005` | `kudu-holy-ark` | Kudu Shofar - The Holy Ark | `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-006` | `kudu-spies-meraglim` | Kudu Shofar - The Spies (Meraglim) | `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-007` | `kudu-messianic-seal-jerusalem` | Kudu Shofar - Messianic Seal of Jerusalem | `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-008` | `kudu-jerusalem` | Kudu Shofar - Jerusalem | `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-009` | `kudu-star-of-david` | Kudu Shofar - Star of David | `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-010` | `kudu-menorah` | Kudu Shofar - Menorah | `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-011` | `kudu-shofar-blowing` | Kudu Shofar - Shofar Blowing | `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-012` | `rams-hoshen-stones` | Ram's Horn Shofar - Hoshen Stones | `-XS`, `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-013` | `rams-jerusalem` | Ram's Horn Shofar - Jerusalem | `-XS`, `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-014` | `rams-star-of-david` | Ram's Horn Shofar - Star of David | `-XS`, `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-015` | `rams-star-of-david-blue-crystals` | Ram's Horn Shofar - Star of David with Blue Crystals | `-XS`, `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-016` | `rams-tka-beshofar-gadol` | Ram's Horn Shofar - Tka BeShofar Gadol | `-XS`, `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-017` | `rams-jerusalem-lions` | Ram's Horn Shofar - Jerusalem Lions | `-XS`, `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-018` | `rams-jerusalem-white-crystals` | Ram's Horn Shofar - Jerusalem with White Crystals | `-XS`, `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-019` | `rams-star-of-david-blue-stone` | Ram's Horn Shofar - Star of David with Blue Stone | `-XS`, `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-020` | `rams-messianic-seal-jerusalem` | Ram's Horn Shofar - Messianic Seal of Jerusalem | `-XS`, `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-021` | `rams-menorah` | Ram's Horn Shofar - Menorah | `-XS`, `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |
| `SAW-SH-022` | `custom-kudu-shofar` | Custom Kudu Shofar, Symbol & Text | `-MINI`, `-XS`, `-S`, `-M`, `-L`, `-XL`, `-J`, `-XJ` |

### Havdalah Sets (`HS`)

| Base SKU | Product ID | Product | Size suffixes |
|---|---|---|---|
| `SAW-HS-001` | `black-havdalah-set` | 925 Silver-Plated Black Havdalah Set | None |
| `SAW-HS-002` | `blue-havdalah-set` | 925 Silver-Plated Blue Havdalah Set | None |
| `SAW-HS-003` | `white-havdalah-set` | 925 Silver-Plated White Havdalah Set | None |
| `SAW-HS-004` | `orange-havdalah-set` | 925 Silver-Plated Orange Havdalah Set | None |
| `SAW-HS-005` | `gold-plated-black-havdalah-set` | Gold-Plated Black Havdalah Set | None |
| `SAW-HS-006` | `gold-plated-blue-havdalah-set` | Gold-Plated Blue Havdalah Set | None |
| `SAW-HS-007` | `gold-plated-orange-havdalah-set` | Gold-Plated Orange Havdalah Set | None |
| `SAW-HS-008` | `gold-plated-red-havdalah-set` | Gold-Plated Red Havdalah Set | None |
| `SAW-HS-009` | `gold-plated-white-havdalah-set` | Gold-Plated White Havdalah Set | None |

### Hanukkah Menorahs (`HN`)

| Base SKU | Product ID | Product | Size suffixes |
|---|---|---|---|
| `SAW-HN-001` | `silver-tone-pearl-white-half-moon-menorah` | Silver-Tone Pearl White Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-002` | `silver-tone-blue-half-moon-menorah` | Silver-Tone Blue Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-003` | `silver-tone-clear-half-moon-menorah` | Silver-Tone Clear Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-004` | `silver-tone-emerald-green-half-moon-menorah` | Silver-Tone Emerald Green Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-005` | `silver-tone-light-blue-half-moon-menorah` | Silver-Tone Light Blue Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-006` | `silver-tone-terracotta-half-moon-menorah` | Silver-Tone Terracotta Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-007` | `silver-tone-turquoise-half-moon-menorah` | Silver-Tone Turquoise Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-008` | `gold-tone-pearl-white-half-moon-menorah` | Gold-Tone Pearl White Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-009` | `gold-tone-blue-half-moon-menorah` | Gold-Tone Blue Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-010` | `gold-tone-clear-half-moon-menorah` | Gold-Tone Clear Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-011` | `gold-tone-emerald-green-half-moon-menorah` | Gold-Tone Emerald Green Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-012` | `gold-tone-light-blue-half-moon-menorah` | Gold-Tone Light Blue Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-013` | `gold-tone-terracotta-half-moon-menorah` | Gold-Tone Terracotta Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-014` | `gold-tone-turquoise-half-moon-menorah` | Gold-Tone Turquoise Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-015` | `silver-tone-pearl-white-rectangular-menorah` | Silver-Tone Pearl White Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-016` | `silver-tone-blue-rectangular-menorah` | Silver-Tone Blue Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-017` | `silver-tone-clear-rectangular-menorah` | Silver-Tone Clear Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-018` | `silver-tone-emerald-green-rectangular-menorah` | Silver-Tone Emerald Green Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-019` | `silver-tone-light-blue-rectangular-menorah` | Silver-Tone Light Blue Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-020` | `silver-tone-terracotta-rectangular-menorah` | Silver-Tone Terracotta Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-021` | `silver-tone-turquoise-rectangular-menorah` | Silver-Tone Turquoise Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-022` | `gold-tone-pearl-white-rectangular-menorah` | Gold-Tone Pearl White Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-023` | `gold-tone-blue-rectangular-menorah` | Gold-Tone Blue Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-024` | `gold-tone-clear-rectangular-menorah` | Gold-Tone Clear Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-025` | `gold-tone-emerald-green-rectangular-menorah` | Gold-Tone Emerald Green Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-026` | `gold-tone-light-blue-rectangular-menorah` | Gold-Tone Light Blue Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-027` | `gold-tone-terracotta-rectangular-menorah` | Gold-Tone Terracotta Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-028` | `gold-tone-turquoise-rectangular-menorah` | Gold-Tone Turquoise Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-029` | `silver-tone-pearl-white-trapezoid-menorah` | Silver-Tone Pearl White Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-030` | `silver-tone-blue-trapezoid-menorah` | Silver-Tone Blue Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-031` | `silver-tone-clear-trapezoid-menorah` | Silver-Tone Clear Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-032` | `silver-tone-emerald-green-trapezoid-menorah` | Silver-Tone Emerald Green Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-033` | `silver-tone-light-blue-trapezoid-menorah` | Silver-Tone Light Blue Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-034` | `silver-tone-terracotta-trapezoid-menorah` | Silver-Tone Terracotta Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-035` | `silver-tone-turquoise-trapezoid-menorah` | Silver-Tone Turquoise Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-036` | `gold-tone-pearl-white-trapezoid-menorah` | Gold-Tone Pearl White Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-037` | `gold-tone-blue-trapezoid-menorah` | Gold-Tone Blue Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-038` | `gold-tone-clear-trapezoid-menorah` | Gold-Tone Clear Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-039` | `gold-tone-emerald-green-trapezoid-menorah` | Gold-Tone Emerald Green Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-040` | `gold-tone-light-blue-trapezoid-menorah` | Gold-Tone Light Blue Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-041` | `gold-tone-terracotta-trapezoid-menorah` | Gold-Tone Terracotta Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-042` | `gold-tone-turquoise-trapezoid-menorah` | Gold-Tone Turquoise Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-043` | `silver-tone-white-blue-half-moon-menorah` | Silver-Tone White and Blue Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-044` | `gold-tone-white-blue-half-moon-menorah` | Gold-Tone White and Blue Glass Half-Moon Hanukkah Menorah | None |
| `SAW-HN-045` | `silver-tone-white-blue-rectangular-menorah` | Silver-Tone White and Blue Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-046` | `gold-tone-white-blue-rectangular-menorah` | Gold-Tone White and Blue Glass Rectangular Hanukkah Menorah | None |
| `SAW-HN-047` | `silver-tone-white-blue-trapezoid-menorah` | Silver-Tone White and Blue Glass Trapezoid Hanukkah Menorah | None |
| `SAW-HN-048` | `gold-tone-white-blue-trapezoid-menorah` | Gold-Tone White and Blue Glass Trapezoid Hanukkah Menorah | None |
