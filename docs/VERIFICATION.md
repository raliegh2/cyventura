# Cyventura verification — October 25, 2026

## Deployment

- Public URL: https://cyventura.church-care-hub.workers.dev
- Cloudflare Worker: `cyventura`.
- Deployment version: `974d7ea8-1011-4f8c-8476-9ed32684eb2e`.
- Frontend assets and API run on Cloudflare Workers; private requests persist in Cloudflare D1 `cyventura-requests`.
- The new database schema was applied before launch. No existing application was modified or deployed.

## Completed checks

| Check | Result |
|---|---|
| Worker API and SQLite-backed persistence/security tests | 8 passed |
| Desktop/mobile Playwright journeys | 10 passed |
| TypeScript Worker and JSX compiler checks | Passed |
| Vite production build and Wrangler deployment dry run | Passed |
| npm audit | Zero known vulnerabilities after patched Undici override |
| Command Deck functional gate | Test, build, check passed |
| Command Deck source review | Pass |
| Command Deck local webaudit | A, 100/100, zero findings |
| Command Deck Trivy dependency scan | Completed; no findings returned |
| Live HTTPS webaudit | A, 100/100; one informational Cloudflare server-banner finding, no errors |
| Live home/request/privacy routes | All HTTP 200 |
| Live `/.env`, `/.git/config` | HTTP 404 |
| Live GET request-list attempt | HTTP 405; no public inbox |
| Live cross-origin submission | HTTP 403 |

The Node tests exercise actual SQLite queries through an adapter matching D1's prepared-statement interface. Browser tests exercise the real local Cloudflare Worker and its local D1 binding. A separate production browser submission was accepted and independently checked in the remote D1 database: reference `CYV-99C5B1C53DBA`. It is marked as synthetic test data, not a customer enquiry. This verifies browser → Worker → production database, not just a mocked success screen.

Other cases covered: invalid fields and consent, honeypot rejection, bounded JSON bodies, source-file denial, prepared SQL handling of hostile text, idempotent retries and payload conflicts, unavailable-service failure, error-state draft retention, navigation, preselected service options, and responsive overflow.

## Visual evidence

The built-in browser was used to inspect navigation and form steps, then to submit the production launch check and verify the live confirmation. The live hero image was checked for successful loading. Playwright supplied automated regression checks and saved desktop/mobile captures at 1536×1024 and 390×664 CSS pixels; screenshots are full-page where appropriate.

The generated home, services/process, and form concepts are retained as `concept-home.png`, `concept-services.png`, and `concept-request.png`. Renders: `desktop-home.png`, `desktop-request.png`, `mobile-home.png`, and `mobile-request.png`. `view_image` was used on the concept/render pairs and mobile captures. Comparison covered hero proportions, oversized typography, warm-white/ink/chartreuse palette, navigation and CTA anatomy, open service rows, dark process band, radio-option form layout, whitespace, and mobile stacking. No material clipping or horizontal overflow remained in the inspected views.

Core hero/service/process/form copy follows the adopted concepts. Intentional differences: the actual 2026 copyright replaces Image Gen's sample year; mobile-app copy avoids an unsupported platform promise; privacy text describes the real foundation; contact/review/error/success states complete the actual request flow. The generated artwork was produced as a separate asset instead of placing a screenshot in the UI. Helper text is associated separately with form controls so accessible names remain clear.

## Provenance and limits

Command Deck North Star run `f5a8690b-67db-4f07-bd6b-7e3a24ab4d9c` completed discovery but its Canvas stage failed with a timeout. It did not produce or verify the finished site. Implementation/design continued directly; the independent Command Deck audit tools listed above completed against the actual source and running application.

The three initial development-tool advisories came through Wrangler/Miniflare's Undici dependency. Pinning Undici to patched version `7.30.1` cleared the audit, and real local Worker/D1/browser behavior was tested afterward. Trivy used Command Deck's offline-scan mode and cached database; its freshness was not independently established. The npm audit queried the advisory registry during this build. Passing checks are scoped evidence, not a guarantee against every vulnerability.

No automatic emails, customer accounts, analytics, payments, file uploads, or custom administrator UI are included. Submitted requests are reviewed privately through Cloudflare D1. Rate limits are per location and do not make the form bot-proof.

Evidence JSON files: `command-deck-audit.json`, `trivy-scan.json`, `dependency-audit.json`, `live-http-checks.json`, `live-webaudit.json`, and `deployment.json`.
