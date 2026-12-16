# Blue Dot Technology — implementation

Static HTML/CSS built from the Claude Design export. Nothing to build or install: open the files directly or serve the folder with any static host.

```
site/                      Marketing site
  index.html               Landing page   (from "Landing Page.dc.html")
  founder.html             Founder Journey (from "Founder Journey.dc.html")
  css/site.css             Shared tokens and components
  js/site.js               Scroll reveal for "01 / What we do"
  images/                  Photos (see below)

templates/                 Printable document templates, US Letter
  article.html             1 page   — the editorial formula, with an "Under the hood" disclosure
  case-study.html          5 pages  — cover, challenge, approach, results, takeaways
  engineering-data-model.html  10 pages — cover, text, diagrams, flow chart, tables, appendix
  skill-file.html          1 page   — skill card
  css/doc.css              Shared page box, type, tables, flow chart
  js/fit.js                Shrinks page cards to fit on narrow screens (screen only)
```

## Photos

The design has three empty photo spots. Each one shows a styled placeholder until you add the file:

| Spot | File |
|---|---|
| Landing hero (DFW skyline) | `site/images/skyline.jpg` |
| Landing band (editorial / architecture) | `site/images/editorial.jpg` |
| Founder Journey (founder photo) | `site/images/founder.jpg` |

Grayscale is applied automatically. The skyline also gets extra contrast and a blue multiply overlay. Use photos at least 2000px wide.

## Templates

Open a template in a browser and print it, or save it as PDF, with margins set to **None** and **Background graphics** turned on. Each `<section class="page">` prints as exactly one sheet, and anything that runs past the page is cut off, so keep copy within each page. Replace the `[bracketed]` placeholders with real content. To fill a figure placeholder (`.figure__box`), swap its inner `<p>` for an `<img>` or inline `<svg>`.

## Open items

- **GET IN TOUCH** buttons point at `#contact` and are marked `TODO`. They need a real destination, such as a `mailto:` address or a booking link.
- The nav **WORK** link and **WORK WITH US** scroll within the landing page, because the design has no separate Work page. **ABOUT** goes to the Founder Journey.

## Offers, checkout and seasonal campaigns

All prices, included hub access, payment links, booking links and campaign dates live in **`site/js/offers.js`**. Prices are also written into the HTML (so search engines and AI assistants can read them without JavaScript). After any price change, run:

```
node scripts/check-offers.mjs
```

It fails if a page's visible price or structured data disagrees with `offers.js`, if a purchase button ships with a link in the HTML, or if seasonal content isn't hidden by default.

**Purchase buttons are off until configured.** Every Buy/Gift/Book button (`data-buy="offer:self|gift|book"`) ships with no link and `aria-disabled`. `offers.js` turns it on only when its link is a real `https://` URL without "PLACEHOLDER". Until then the button is greyed out and the "call or text" note shows.

### Setting up Stripe (one Payment Link per offer and purpose)

| Link | Offer | After payment, redirect to |
|---|---|---|
| `starter-session.pay.self` | $249 | `https://bluedotdallas.com/learn/redeem.html?for=self` |
| `starter-session.pay.gift` | $249 | `https://bluedotdallas.com/learn/certificate.html?offer=starter-session&code={CHECKOUT_SESSION_ID}` |
| `ai-person-at-work.pay.self` | $795 | `https://bluedotdallas.com/learn/redeem.html?for=self` |
| `ai-person-at-work.pay.gift` | $795 | `https://bluedotdallas.com/learn/certificate.html?offer=ai-person-at-work&code={CHECKOUT_SESSION_ID}` |

On the gift links, add optional custom fields for the recipient's name and a message, so the order record shows who it's for. Booking links (`book`) go to a Cal.com/Calendly event per offer, with a required "Gift code or receipt email" question. The workshop has only a booking link; it's invoiced once the date is set.

### Gift fulfillment and redemption

1. The buyer pays through the gift Payment Link. Stripe emails a receipt.
2. Stripe redirects to `learn/certificate.html`, which shows a printable certificate. Its gift code is the last 12 characters of the Stripe Checkout Session ID. A page without a valid session ID shows no certificate.
3. The recipient goes to `learn/redeem.html`, books a time and enters the gift code.
4. Before the session, match the code to the payment in Stripe (Payments → the Checkout Session whose ID ends in the code) and confirm it hasn't been used. Mark it used (e.g. add metadata or a note on the payment).
5. After the first session, invite the person to Blue Dot Hub for the included period.

Certificates are valid twelve months from purchase (`giftValidMonths`).

### Seasonal content

Anything with `data-season="<id>"` ships `hidden`. `offers.js` shows it between the season's `start` and `end` (US Central) and removes it from the page afterwards. Without JavaScript it stays hidden. Preview any date with `?preview-date=YYYY-MM-DD`. Delete the markup in the first site update after the end date.

Current: `christmas-2026`, 16 Dec 2026 → 26 Dec 2026 00:00 CT (homepage banner; the "no shipping deadline" line on `learn/gift.html`).
