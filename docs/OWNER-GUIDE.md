# Cyventura owner guide

## Your live website

https://cyventura.church-care-hub.workers.dev

This is Cloudflare's account-provided address. The `church-care-hub` part is the account's existing Workers subdomain; it is not a Cyventura brand decision. A custom Cyventura domain can be connected later without changing the frontend/backend architecture.

## Where customer requests go

Open your Cloudflare dashboard, select **Workers & Pages → D1**, then the **cyventura-requests** database. The **project_requests** table holds submitted enquiries. Use its SQL console to review the inbox:

```sql
SELECT reference, created_at, service, project_name, description,
       timeline, budget, contact_name, company, email, status
FROM project_requests
WHERE is_test = 0
ORDER BY created_at DESC;
```

No request details can be retrieved from the public website. Protect access to your Cloudflare account and do not share database exports publicly. The app does not currently send email notifications: check this inbox manually until notifications or a private admin area are added.

The launch verification request `CYV-99C5B1C53DBA` is marked `is_test = 1`, so it is excluded from that inbox query. No genuine customer data was used in verification.

Available status values are `new`, `reviewing`, and `closed`. Update a specific request after checking its reference, for example:

```sql
UPDATE project_requests
SET status = 'reviewing'
WHERE reference = 'THE-EXACT-REFERENCE';
```

## Files to edit

| Change | File |
|---|---|
| Service options and descriptions | `src/services.mjs` |
| Home page, request form, privacy notice | `src/main.jsx` |
| Colors, fonts, spacing, responsive layout | `src/style.css` |
| Hero artwork | `public/architecture.png` |
| Title and search/social metadata | `index.html` |
| Submission API and security headers | `worker/index.ts` |
| Field validation and accepted values | `worker/validation.mjs` |
| Cloudflare resources and deployment settings | `wrangler.jsonc` |

When changing service IDs or timeline values, update frontend values, server validation, and database constraints together. Keep schema changes in a new migration file; do not rewrite an already applied migration.

## Safe update path

1. Edit the source and test locally with the isolated D1 database.
2. Run `npm test`, `npm run check`, `npm run build`, `npm run test:e2e`, and `npm audit`.
3. If adding a schema migration, apply it remotely with `npm run db:remote` after review.
4. Deploy with `npm run deploy` using your existing Cloudflare login.
5. Check the live home, privacy and request pages. If testing a submission, label it clearly as a test and mark only that known record as `is_test = 1`.

Cloudflare retains deployed Worker versions. The verified initial deployment is `974d7ea8-1011-4f8c-8476-9ed32684eb2e`. A code rollback does not undo database schema changes; plan migrations to remain compatible with the previous Worker where possible.

## Foundation boundaries

There is no public email address, automatic email confirmation, payment processing, customer login, file upload, or custom admin dashboard. Customers receive an on-screen reference; their supplied email is stored so you can follow up manually. No prices, response deadlines, client logos, testimonials, or delivery guarantees were invented.

The form uses same-origin JSON submissions, bounded fields/body size, a hidden spam field, Cloudflare's rate limiter, and prepared SQL statements. Rate limiting is approximate and per Cloudflare location, not a complete CAPTCHA substitute. Stronger bot controls and email notifications can be added as traffic grows.
