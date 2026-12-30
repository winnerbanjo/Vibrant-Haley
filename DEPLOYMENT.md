# Deployment preparation

The project is configured for `https://vibranthaleyskincare.com` and does not change DNS or deploy automatically.

## Production environment

Set these in the deployment provider's encrypted environment settings. Do not commit live values.

```dotenv
NEXT_PUBLIC_NILE_API_URL=https://api.nile.ng/storefront/v1
NILE_API_KEY=<merchant Nile publishable key>
NEXT_PUBLIC_EXPECTED_STORE=vibranthaleyskincare
NEXT_PUBLIC_SITE_URL=https://vibranthaleyskincare.com
```

`NEXT_PUBLIC_NILE_API_KEY` is a compatibility fallback, but `NILE_API_KEY` is preferred so the key remains server-side. `.env.local` is gitignored. `.env.example` contains names and safe non-secret defaults only.

## Release procedure

1. Add the merchant key to the host's encrypted production environment.
2. Build and deploy a preview release. Verify the server returns the expected store identity and inspect live product/category pages without placing orders.
3. Before enabling order submission, configure delivery zones and fee rules in Nile. Current live settings have shipping fees disabled and zero zones. Current payment settings mark bank transfer and cash on delivery available, with no connected gateway. The storefront currently directs checkout to WhatsApp until delivery totals can be calculated and the merchant confirms the supported payment handoff.
4. Confirm the production domain with the host and check that the application proxy accepts `https://vibranthaleyskincare.com` via `NEXT_PUBLIC_SITE_URL`. Upstream Nile requests from this app are server-side and omit the browser `Origin` header, so the current proxy flow does not require Nile browser-origin entries. If direct browser API access is enabled later, allowlist both production and local origins in Nile.
5. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` against the release configuration.
6. Complete sandbox-only payment checks if the Nile merchant account exposes a sandbox. This project has not initiated live transactions.
7. Review the preview on desktop and mobile, then approve a production deployment. DNS and public deployment remain intentionally untouched.

Do not enable an order-submission checkout until Nile delivery rules and the matching checkout payload have been confirmed against this merchant account.
