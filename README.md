# Vibrant Haley Skincare storefront

Responsive Next.js storefront for Vibrant Haley Skincare, configured for the Nile Storefront API. The local preview uses port 3002.

## Local development

Install dependencies, provide the Nile publishable key in the existing `.env.local`, then run `npm run dev -- --port 3002`.

```dotenv
NEXT_PUBLIC_NILE_API_URL=https://api.nile.ng/storefront/v1
NILE_API_KEY=your_nile_publishable_key
NEXT_PUBLIC_EXPECTED_STORE=vibranthaleyskincare
NEXT_PUBLIC_SITE_URL=http://localhost:3002
```

`NILE_API_KEY` is read on the server and is preferred. `NEXT_PUBLIC_NILE_API_KEY` remains supported for compatibility, though a server-only variable is recommended. Never commit `.env.local`. The existing local configuration currently has blank key values, so no live Nile response has been verified in this workspace. The app does not substitute mock products.

## Included

- Editorial home, shop, category, product, search, wishlist, cart, checkout-help, account, orders, about, and contact routes
- Nile store identity guard and server-side catalogue loaders with 30-second data revalidation and pagination
- Server-side allowlisted Nile proxy for browser cart and customer operations
- Persistent anonymous bag state, wishlist, product variants, dynamic metadata, product structured data, sitemap, robots rules, loading, error, and not-found states
- Editable, unpublished merchant policy prompts in `MERCHANT_POLICY_TEMPLATES.md`

The checkout page intentionally routes customers to WhatsApp while delivery zones and fee rules remain unverified. It does not create incomplete orders or infer payment success. Account OTP and Nile cart calls are implemented but require the merchant key and live account configuration to validate.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

See `TEST_REPORT.md` for what has and has not been verified. See `DEPLOYMENT.md` before production configuration.
