# Test report

## Automated checks

- ESLint: passed
- TypeScript: passed
- Vitest: 5 controlled tests pass across catalogue normalization and proxy behavior
- Production build with the live key configured: passed
- `npm audit --audit-level=high`: 0 vulnerabilities
- Local preview: HTTP 200
- `.env.local`: confirmed gitignored

Unit and proxy tests use fixtures and do not contact Nile, mutate carts, send OTPs, or make orders/payments.

## Live read-only checks

- Nile `GET /status`, `GET /store`, paginated product catalogue, and categories all returned HTTP 200.
- Store identity matched Vibrant Haley Skincare, store was active, and currency was NGN.
- 6 products and 6 categories were retrieved. All 6 products were marked published and in stock by Nile, with no variants returned.
- 14 distinct product image URLs responded with HTTP 200. Product detail page rendered the live description, category, price, and gallery.
- Local proxy returned HTTP 200 for status, store, products, and categories.
- Homepage and product detail were checked in the browser. Desktop and mobile screenshots were captured in the preview review.

## Merchant-dependent flows not exercised

- Shipping is disabled and Nile returns zero delivery zones. Checkout remains WhatsApp-assisted and does not submit an incomplete order.
- No connected payment gateway is returned. Nile marks bank transfer and cash on delivery available, but payment confirmation and return flows were not tested.
- Cart mutations, customer OTP, profile/order history, checkout submission, transfer proof, payment failure/retry, and order verification were not exercised against live data.
- No live order, payment, proof submission, or OTP was initiated.

Do not interpret unrun merchant-dependent flows as passed.
