# Fragrances Notwane: demo site handover

Demo by Pixel Code · to be hosted at `demo.pixelcode.co.za/fragrancesnotwane`

A static front end (HTML, CSS, JS). There is no server code, no database and no payment processing. Every listing, price and photo comes from the live catalogue at notwanepharmacy.store (1,347 products, 1,069 in stock, snapshot 6 December 2026).

---

## 1. How it is built

| What | Where |
|---|---|
| Page sources (edit these) | `src/pages/*.html` (JSON front matter + body) |
| Shared header / footer | `src/partials/header.html`, `footer.html` |
| Build pages | `node tools/build-pages.js` → writes the root `*.html` files (33 pages) |
| Rebuild catalogue | `node tools/build-catalogue.js` → `assets/js/catalogue.js` |
| Styles | `assets/css/fn.css` (system, header, footer, concierge), `fn-pages.css` (page layouts), `fn-glass.css` (the Night Gallery look: liquid glass, rose gold, home page, Scent Swipe; loads last and wins) |
| Scripts | `fn-core.js` (cart, wishlist, theme, search, shared helpers) · `fn-pages.js` (home) · `fn-shop.js` (shop, brands, families, product) · `fn-experience.js` (Worlds, quiz, Studio) · `fn-commerce.js` (cart, checkout, account, boutique, content) · `fn-concierge.js` · `fn-swipe.js` (Scent Swipe pop-up) · `fn-three.js` (3D) |
| Libraries (CDN) | GSAP + ScrollTrigger, Lenis, Three.js 0.160 |

Do not edit the root `*.html` files by hand. They are overwritten on every build.

### Deploying
Upload the whole folder (except `src/` and `tools/` if you like) to `/fragrancesnotwane/`. The `.htaccess` file:
- 301-redirects the old WooCommerce URLs (`/shop/`, `/cartpage/`, `/tcs/`, `/my-account/`, `/product-category/…`, `/product/<slug>/`) to the new pages;
- sets `ErrorDocument 404` to the custom “This scent has evaporated.” page.

`404.html` uses `<base href="/fragrancesnotwane/">` so its styles load from any depth. Because of this it **only looks right on the live path**, not when previewed from a local folder. If the folder name changes, update `base` in `src/pages/_404.html`, `RewriteBase` and `ErrorDocument` in `.htaccess`, then rebuild.

`shop/index.html` is a plain redirect to `store.html` for servers that ignore `.htaccess`.

---

## 2. Content the client must confirm or supply

Every one of these is shown on the site with a visible dashed “todo” label, so nothing invented passes as fact.

### Business details
- [ ] Opening hours (boutique, contact, footer, concierge)
- [ ] Shop number in The Fields Mall, landline, email address
- [ ] Privacy contact email
- [ ] Founder story, year opened, team photos (Our Story page)

### Money
- [ ] Delivery fees per zone (Gaborone, courier to other towns). Free delivery over **P2,500** and the 2–5 / ~10 working-day times are taken from the client’s existing T&Cs.
- [ ] Gift-wrapping fee (cart, checkout, Studio, product page)
- [ ] Consultation length and any fee
- [ ] Payment methods: card via FNB (from the T&Cs) is shown as live; **EFT, Orange Money and MyZaka are placeholders** until the client confirms them.
- [ ] Promo code `DEMO10` (10% off) exists only for the demo. Remove it or replace it with real codes.

### Product data
- [ ] **Notes and families are indicative.** 174 products have full note pyramids and 650 have a family, matched from public perfume information by name. Where notes are missing, the page says “the boutique is adding its full notes”. The client should check notes and families before launch.
- [ ] Authenticity / supplier wording on product pages (“client to confirm supplier wording”)
- [ ] Higher-resolution product photos: some store images are very small (for example Sauvage Elixir 60 ml is 93 px wide). The site limits how far they are enlarged, but sharper photos will look far better on the dark theme.
- [ ] 360° product spin photos (the product page currently tilts the single store photo)
- [ ] Old product slugs: `/product/<slug>/` redirects assume the slugs in the catalogue match the old store. Spot-check a few after deployment.

### Brand and photography
- [ ] **Logo files.** The site uses the supplied white landscape logo (`FN-landscape-wht.webp`, hotlinked from fragrancesnotwane.com). In the light theme it is shown dark with a CSS filter as a stand-in. Please supply a dark version of the logo (SVG preferred) and a square icon for the favicon.
- [ ] Boutique photography: entrance, niche wall, designer shelves, gift counter (boutique page and virtual tour)
- [ ] Journal articles and images (three demo articles are written in-house and marked)
- [ ] **Mood photography (stand-ins).** The home page backgrounds (stone wall, velvet, satin, jasmine, smoke, rock) are free Unsplash photos used as placeholders: Lakshya Soni, Clément M., Kássia Melo, Ivette Peña, Noah Kroes, Kristiana Pinne, Parth Chauhan, M Sohaib. Replace with the client's own shoot, or keep them (the Unsplash licence allows it; credit is appreciated). The IDs are in `FN.mood` in `fn-pages.js`.
- [ ] Instagram: the feed shows store products until the client connects the account (Instagram Basic Display / Graph API token)

### Legal
- [ ] Terms, privacy, delivery and returns pages are rewritten from the client’s current T&Cs (Botswana law, FNB, 18+, 7-day returns). **Terms and privacy are marked “for client and legal review.”** Privacy refers to the Botswana Data Protection Act and the Information and Data Protection Commission.

---

## 3. What is demo-only

| Feature | In the demo | For the live site |
|---|---|---|
| Cart, wishlist, quiz results, Studio designs | Saved in the visitor’s browser (`localStorage`, keys starting `fn-`) | Fine to keep, or sync to accounts |
| Checkout | Validates the form, saves a pretend order `FN-XXXXXX`, shows the confirmation page. **No payment is taken, no card details are collected, no order is sent.** | Connect WooCommerce / FNB gateway |
| Accounts, login, register | Stored in this browser only | Connect to the store’s customer accounts |
| Order tracking | Simulated stages for orders made in the demo | Connect to order status / courier |
| Consultation booking, contact form | Saved locally, then opens WhatsApp with the details | Send to email or a booking system |
| Concierge | Rule-based, runs in the browser over the real catalogue. Handles gifts, signature scent, “similar to…”, layering, long-lasting (with an honest disclaimer), delivery, returns, payment, authenticity, boutique, tracking. Hands off to WhatsApp with a chat summary. | Optionally connect an AI model server-side. Keep the WhatsApp hand-off. |
| Scent Swipe | A pop-up deck of up to 60 in-stock bottles (bestsellers first, filter by wearer or niche). Swipe left = next, right = back, up = like (Scent Wardrobe), down = add to bag; buttons and arrow keys do the same. Opens from the swipe icon in the header, the menu and the home hero. | Works as is |
| Product images | Hotlinked from the store via `i0.wp.com` | Serve from the live store or a CDN |

---

## 4. Rules the site follows

- Authentic fragrances only. The concierge refuses “dupe”, “clone” and “inspired by” requests and offers authentic alternatives.
- Brand names appear as text only; no brand logos.
- No reviews, ratings, sales figures or longevity hours are invented. Stats on the Story page are counted live from the catalogue.
- Prices are shown in Pula as `P2,000.00`.
- Footer: “Made with ❤️ by Pixel Code” → https://pixelcode.co.za

---

## 5. Quality notes

- "Night Gallery" look: Apple-style liquid glass, noir with rose gold by default, and a light ivory-and-rose alternative (atomiser toggle), saved per visitor. Glass falls back to solid panels when the visitor asks for reduced transparency or more contrast.
- No sound anywhere on the site (removed at the client's request).
- Respects reduced motion: the loader, scent trail, 3D and scroll animations are switched off or simplified.
- Responsive from 320 px to 2560 px; mobile bottom bar; tap targets at least 44 px.
- Keyboard: every control is reachable; `Esc` closes panels; `Ctrl/Cmd + K` search, `Ctrl/Cmd + J` concierge.
- 3D (hero bottle, Studio gift box) falls back to a 2D image when WebGL is unavailable.
