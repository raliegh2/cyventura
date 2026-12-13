# Cyventura

Cyventura's public company website and project-request intake foundation.

**Live:** https://cyventura.church-care-hub.workers.dev

The frontend is a React/Vite build hosted as Cloudflare Worker assets. The same Worker provides the request API, and Cloudflare D1 stores private enquiries. There are no customer accounts, public request lists, analytics, or automatic emails.

## Local development

Requires Node.js 22.12 or newer.

```sh
npm ci --ignore-scripts
npm run db:local
npm run build
npm run dev
```

Open http://127.0.0.1:4180. Rebuild after editing frontend source; Wrangler runs the built assets. Local D1 data is isolated from production.

## Verify and deploy

```sh
npm test
npm run check
npm run test:e2e
npm audit
npm run db:remote
npm run deploy
```

Browser tests use installed Google Chrome. The Worker is TypeScript; frontend JSX is checked for compiler compatibility rather than strict TypeScript coverage. Wrangler's development dependency `undici` is pinned to the patched `7.30.1` through an npm override; keep it and the dependency lockfile reviewed during upgrades.

See [the owner guide](docs/OWNER-GUIDE.md) for reviewing enquiries and making updates, and [verification](docs/VERIFICATION.md) for actual checks and known limits.

## Product decisions

- Services: web applications, local systems, mobile applications, automation/integrations, and other software.
- Three-step form: service/project name, description/timeline/optional budget, then contact details and privacy consent.
- Each accepted submission receives a reference. Network retries are idempotent; changed payloads cannot silently overwrite an earlier request.
- No business email or custom domain is displayed yet, following the owner's instruction to launch the foundation first.
- Submitted data stays private in D1. The account owner reviews it in Cloudflare; a custom admin dashboard is outside this foundation.

Command Deck project: `cyventura`, Build Studio. North Star discovery run `f5a8690b-67db-4f07-bd6b-7e3a24ab4d9c` completed Scout, but Canvas timed out. The site was then designed and implemented directly; Command Deck's separate functional, source-review, webaudit and Trivy checks completed successfully.

## GitHub ownership and recovery

This is the standalone source repository. Command Deck includes a pinned Git submodule; deploy from this repository using its own build, tests and release gates. Secrets, local Wrangler state and production customer data are excluded.

Install with `npm ci --ignore-scripts`, then run `npm run check`, `npm test` and `npm run build`. Existing Worker and database identifiers describe the current deployment; provision separate resources before deploying into another account.
