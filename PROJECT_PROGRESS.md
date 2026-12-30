# Project progress

## Implemented

- Responsive Next.js storefront with announcement, live category navigation, shared footer, and three campaign slides.
- Shop-all, category, product, search, wishlist, persistent cart, checkout help, account, orders, about, and contact pages.
- Nile server loaders with a 30-second revalidation window, pagination, store identity checks, and an allowlisted server proxy.
- Variant-aware purchase controls, touch/zoom product gallery, search suggestions, customer OTP/profile/order integration points, and cart endpoints.
- Metadata, sitemap, robots configuration, product structured data, error/loading/not-found states, deployment notes, and editable unpublished policy prompts.
- Actual merchant logo, product data, category data, and product imagery load from Nile. No product mock data is used.

## Live Nile verification

The publishable key is configured only in `.env.local`, which is gitignored and has restricted local file permissions. The key is not in Git, `.env.example`, or the application bundle.

- `GET /status`: HTTP 200, active storefront
- `GET /store`: HTTP 200, store URL `vibranthaleyskincare`, merchant name `Vibrant_Haley_Skincare`, NGN currency, logo present
- `GET /products?page=1&limit=100`: HTTP 200, all 6 published products on 1 page
- `GET /categories`: HTTP 200, 6 categories
- Product image checks: 14 unique source URLs responded with HTTP 200
- Local proxy checks for status, store, products and categories: HTTP 200

Product names and prices returned were Tumeric and Kojic soap (NGN 5,000), Earth creation collagen with probiotics (NGN 48,000), Yc Whitening Gold Caviar Face Wash (NGN 9,000), Tiam B3 Source (NGN 16,500), Frozen detox (NGN 14,000), and EOS shea 24H moisture body lotion pomegranate raspberry (NGN 24,000). Nile reported all six as published, available, and in stock. No variants were returned for these products.

The server-side proxy does not forward the browser `Origin` header to Nile, so Nile's allowed-browser-origin list is not used by this architecture. The local proxy checks browser requests against `NEXT_PUBLIC_SITE_URL`. Direct browser-to-Nile requests, if introduced later, require origins to be allowed in Nile.

## Merchant settings and remaining dashboard work

- Store is active and storefront is open.
- Shipping fee is disabled and Nile currently returns zero delivery zones. Delivery and pickup calculations cannot be completed until the merchant configures the applicable delivery rules.
- Nile marks bank transfer and cash on delivery available. `connectedGateways` is empty. The API also reports card as payable while returning no connected gateway, so card processing was not treated as verified.
- Checkout stays WhatsApp-assisted. It does not invent shipping, submit an order, initiate payment, send an OTP, or claim payment success.

## Unverified live mutations

Cart writes, customer OTP, profile/orders, checkout submission, transfer-proof upload, payment callbacks, and failure/retry handling have not been exercised against the live account. The cart endpoints and account/payment UI integration points are implemented, but no customer or financial action was sent during verification. No live order or payment was initiated.

## Preview

The preview remains available at `http://localhost:3002` and was reviewed at desktop and mobile sizes with live products and the merchant logo visible.
