# Abou Diwan Cloudflare website

Production Worker: abou-diwan-auto-market. Dedicated D1 and private R2 resources are both named joseph. The build emits the verified bindings automatically. The website reads only D1 and R2; existing public catalog rows and gallery URLs were staged there. Existing static presentation images are bundled with the Worker assets.

The new login uses D1 accounts, salted PBKDF2-SHA256 password verifiers, expiring hashed session tokens and secure HttpOnly cookies. Public staff registration requires no email confirmation and grants no access until an administrator approves it. The initial administrator is provisioned privately in D1. Never put passwords or password verifiers in the repository.

The legacy system is retained in Git history and was not modified or deleted. The owner requested a Cloudflare-only cutover without access to the former private source. Only accessible public data was copied; prior private inquiries, drafts, accounts and unlisted objects were unavailable. The marker cloudflare-live denotes this cutover, not a verified private-data export.

Use `npm run build` followed by the existing Workers Builds deployment. Apply schema.sql and auth.sql to a new database before loading data. Use `npm run showroom:smoke` on a disposable local catalog copy for end-to-end testing.

## Photo CDN

Masters remain at their immutable original R2 keys. Optimized 640px WebP previews use the separate `preview/<folder>-<original-name>.webp` keys. The Worker selects previews with `?preview=640` and falls back to the master if a preview does not exist. Cache keys are normalized and the Cloudflare Cache API is used for successful GET responses, avoiding repeated storage reads at the edge. Existing original files stay unchanged. New uploads retain up to 2560px resolution with high-quality WebP encoding and automatically generate previews. The full-screen gallery uses the master. No paid image transformation service is required.

## Branded Google search visibility

The canonical production hostname is set in `src/lib/site-identity.ts`. For a future custom domain, configure `VITE_SHOWROOM_CANONICAL_ORIGIN` at build time and update the official business profiles to use the same address. In Google Search Console, create a URL-prefix property for the primary website, verify ownership with the provided HTML file in `public/` or set the build variable `VITE_GOOGLE_SITE_VERIFICATION` to the provided meta tag content, then submit `/sitemap.xml` and request inspection of the homepage. Verification and indexing are controlled by Google and cannot guarantee search ranking.
