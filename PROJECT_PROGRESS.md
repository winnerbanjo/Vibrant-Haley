# Project progress

## Implemented

- Built a responsive Next.js storefront with shared announcement/header/category navigation/footer and editorial campaign sections.
- Added shop-all, category, product details, search, wishlist, persistent bag, checkout guidance, account, order-history, about, and contact pages.
- Added Nile server loaders, store identity protection, 100-item pagination, server fetch revalidation at 30 seconds, a browser-facing route allowlist, and a server-held API key path.
- Added variant-aware purchase controls, product gallery with zoom and touch navigation, cart operations, wishlist, OTP request/verify and order/profile UI integration points.
- Added SEO metadata, product structured data, sitemap, robots configuration, loading/error/not-found experiences, and responsive campaign backgrounds.
- Added initial unit tests for catalogue normalization and store identity.
- Kept unpublished merchant policy prompts in a separate editable draft.

## Live integration status

The continuation brief said the Nile key and settings had been supplied, but the attached text has no credential. The project `.env.local` exists and has the correct variable names, but both `NILE_API_KEY` and `NEXT_PUBLIC_NILE_API_KEY` are blank. No Nile request has been authenticated in this session. Merchant name, product/category counts, live product images, store status, shipping, gateway, cart, customer, and payment capabilities therefore remain unverified. There is no local product fallback.

The proxy checks the incoming browser origin against `NEXT_PUBLIC_SITE_URL`. Its upstream Nile requests are server-side and omit the browser `Origin` header. Direct browser-to-Nile requests would require the local and production origins to be allowed by Nile.

## Known merchant-dependent limitations

- Checkout remains a contact-assisted handoff because shipping zones and fees were previously absent and could not be rechecked without credentials. No shipping fee is fabricated and no order or payment is initiated.
- Cart, account OTP, profile, order, payment and proof endpoints are wired to the documented route surface, but cannot be tested against the merchant account without a key. No live OTP or transaction was sent.
- Hero campaign backgrounds are original editorial environments. Actual products can be layered from Nile responses when the key is configured. The product packaging is not synthesized.
- Final screenshots with live product photography and a live merchant count cannot be produced until the key is present. The local preview remains available at `http://localhost:3002`.
