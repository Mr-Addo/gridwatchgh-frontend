# GridWatch GH — Frontend

Community electricity outage reporting, monitoring and safety advisory application for Ghana. A Level 300 Computer Science Web Technologies examination project.

**Current phase: F3 — Safety Tips and Bookmarks.** F0's landing page, F1 account/profile functionality and F2 power-reporting functionality remain available. Public safety tips, server-driven category/search filters and pagination, authenticated bookmark actions and a protected Saved tips page are implemented. Administrative dashboards remain a future phase.

- Frontend repository: <https://github.com/Mr-Addo/gridwatchgh-frontend>
- Backend repository: <https://github.com/Mr-Addo/gridwatchgh-backend>
- Planned frontend deployment: <https://mr-addo.github.io/gridwatchgh-frontend/>
- Working branch supplied by the student: `feature/f3-gridwatch-tips`.

## Run locally

Use Node.js 24 or newer for development tools and tests. The website itself only needs a modern browser with ES modules, Fetch, AbortController and CSS Grid. There are **no npm dependencies and no build step**; installation is unnecessary.

In a terminal opened in this frontend repository:

```bash
node scripts/gridwatch-serve.mjs
```

Open <http://127.0.0.1:5500/>. Stop the preview with Ctrl+C. `npm start` is an equivalent optional convenience command. The preview binds only to loopback, serves public HTML/assets, and does not proxy or alter the backend.

To exercise the GitHub Pages directory structure locally, open <http://127.0.0.1:5500/gridwatchgh-frontend/>. This still selects the local API because environment selection uses the hostname.

The landing and About views work with the backend offline. To test a successful local connection, F1 account flow, F2 outage flow or F3 tips/bookmark flow, the student must independently have the existing backend running at `http://localhost:3000`; follow its own README and private configuration. F3 does not run migrations, seeds or backend commands. Use port **5500** for the frontend, which matches the backend's documented development CORS origins. Do not open the HTML using `file://`; browsers restrict ES modules and requests on that scheme.

## Architecture

| File | Responsibility |
| --- | --- |
| [index.html](./index.html) | Semantic header/main/footer, navigation, trusted static templates and no-JavaScript message |
| [gridwatch-tokens.css](./assets/css/gridwatch-tokens.css) | Palette, spacing, typography, radii and layout tokens |
| [gridwatch-base.css](./assets/css/gridwatch-base.css) | Base styles, typography, shared grids, focus and reduced motion |
| [gridwatch-components.css](./assets/css/gridwatch-components.css) | Buttons, cards, forms, statuses, tables, alerts, loading and empty states |
| [gridwatch-layout.css](./assets/css/gridwatch-layout.css) | Responsive site shell, landing and informational page layouts |
| [gridwatch-config.js](./assets/js/gridwatch-config.js) | Public API base URL and timeout selection |
| [gridwatch-api.js](./assets/js/gridwatch-api.js) | JSON transport, bearer header support, response envelopes and typed errors |
| [gridwatch-auth.js](./assets/js/gridwatch-auth.js) | Registration/login validation, authenticated state, sessionStorage token lifecycle and protected requests |
| [gridwatch-outages.js](./assets/js/gridwatch-outages.js) | Canonical outage statuses, report validation, recency and confirmation eligibility helpers |
| [gridwatch-tips.js](./assets/js/gridwatch-tips.js) | Tip query construction, pagination/response validation, bookmark identifiers and official-status labels |
| [gridwatch-router.js](./assets/js/gridwatch-router.js) | Hash resolution and hashchange lifecycle |
| [gridwatch-ui.js](./assets/js/gridwatch-ui.js) | Text-only DOM helpers, status labels, messages and reusable states |
| [gridwatch-views.js](./assets/js/gridwatch-views.js) | Trusted template rendering, authentication/profile views, public outage/tip feeds, protected reports, summaries and saved tips |
| [gridwatch-app.js](./assets/js/gridwatch-app.js) | Initialization, session restoration, authenticated navigation, logout, mobile menu, page title and focus management |
| [gridwatch-serve.mjs](./scripts/gridwatch-serve.mjs) | Dependency-free local static preview |
| [gridwatch-check.mjs](./scripts/gridwatch-check.mjs) | Lightweight source consistency checks |
| [tests/](./tests/) | Node built-in isolated tests |

The supported routes are `#/` (home), `#/about`, `#/register`, `#/login`, `#/profile`, public `#/updates` and `#/tips`, protected `#/report`, `#/my-area` and `#/saved`. `#/outages` and `#/summary` are compatibility aliases for the updates and area-summary views. Unknown hashes show a recovery view with a working home link. All assets and module imports are relative, so refresh and browser back/forward do not require server-side route rewriting. A `.nojekyll` marker keeps this a plain static deployment. No service worker or external CDN/font dependency is introduced.

### Design system and accessibility

- Deep navy `#0F172A`, amber `#F59E0B`, light slate `#F8FAFC`; local system fonts and an original SVG neighbourhood illustration avoid external requests.
- Amber is used with navy text. Status text uses darker green/red/amber on pale backgrounds, with an explicit label as well as color. The canonical values remain `POWER_ON`, `OUTAGE`, `LOW_VOLTAGE`.
- Reusable component classes live in the component stylesheet. F1 forms pair every control ID with `label[for]`, associate help/error text via `aria-describedby`, and set `aria-invalid` after validation.
- Future tables must use a caption, column/row header `scope`, and a labelled `.table-scroll` wrapper with `tabindex="0"` when horizontal scrolling is needed. These patterns still need browser verification when actual forms/tables are introduced.
- Skip link, landmarks, logical headings, 44px-or-larger main controls, visible focus, active-page indication, mobile menu state and Escape handling, route-change heading focus, and reduced-motion rules are implemented.
- Connection results update an existing polite live region. Pending checks disable duplicate activation and show loading text. Leaving About aborts a pending request and prevents stale UI updates.
- Tip cards render published server content as text nodes, show the server-owned `isOfficial` value without inference, expose labelled bookmark controls, and use explicit loading, success, error and empty states.

### API dependency and client behavior

The sibling [API_CONTRACT.md](../gridwatchgh-backend/API_CONTRACT.md) is authoritative. Read it before introducing later feature integrations; do not copy a competing contract here. The backend's CommonJS convention applies only to the backend. Frontend ES modules are required by this project's scope.

| Browser hostname | API base |
| --- | --- |
| `localhost`, `127.0.0.1`, IPv6 loopback | `http://localhost:3000/api` |
| `mr-addo.github.io` and other non-loopback hosts | `https://gridwatchgh-backend.onrender.com/api` |

Configuration is public and immutable per initialization. It contains no credentials. There is no query-string API override. Unknown preview hosts use Render; use loopback for local development.

The client accepts paths relative to the configured API base, such as `/health`, with query parameters passed separately. It unwraps `{ "data": ... }`, returns `null` for HTTP 204, and throws `ApiError` with `code`, `status` and a message. Server error codes/messages are preserved as data and must be rendered as text. Invalid success envelopes, unreadable responses, non-JSON proxy errors, network/CORS failures, cancellation and timeouts are handled separately. HTTP error status is preserved when available; transport failures have status `0`.

Requests time out after **20 seconds**, including response body reading. There are no automatic retries, to avoid duplicating write actions. A cold Render service may need a second manually triggered check. Browser CORS failures and offline failures are both surfaced as network errors; inspect DevTools for the actual cause. Redirects are rejected, cookies are omitted, and bearer tokens are supplied per protected request. Backend authorization remains mandatory regardless of UI visibility or eligibility hints.

F1 integrates **POST `/api/auth/register`**, **POST `/api/auth/login`**, **GET `/api/profiles/me`** and **PATCH `/api/profiles/me`**, in addition to F0's explicit **GET `/api/health`** check. Registration omits `confirmPassword`; profile updates omit email, role, IDs and timestamps. The server remains authoritative for identity and authorization.

F2 integrates public **GET `/api/outages`** with city, neighbourhood, canonical status, `since`, page and limit query parameters; protected **POST `/api/outages`**, **POST `/api/outages/:id/confirm`** and **GET `/api/outages/summary`**. Report writes send only city, neighbourhood, status, optional non-negative duration and optional non-empty notes. The server supplies timestamps, confirmation totals, verification status, profile-scoped area rules and the fixed 24-hour summary window.

F3 integrates public **GET `/api/tips`** with category, search, page and limit query parameters; protected **GET `/api/tips/bookmarks`**, **POST `/api/tips/:id/bookmark`** and **DELETE `/api/tips/:id/bookmark`**. Bookmark state is refreshed from the server, not inferred from local content. The UI handles duplicate `409`, missing `404`, expired `401`, successful `201` bookmark responses and successful `204` removal responses. The server remains authoritative for published visibility, timestamps and `isOfficial`.

### Session and security decisions

- A successful register/login response establishes the in-memory authenticated user and stores only the JWT in `sessionStorage` under the module-owned key `gridwatchgh.auth.token`. `sessionStorage` keeps the session scoped to a browser tab and is cleared when that tab's storage context ends; it does not provide XSS protection because JavaScript can read it. Strong output encoding, no HTML injection sinks, no credential logging and backend authorization remain required safeguards.
- On refresh, a stored token is validated with **GET `/api/profiles/me`**. A `401` from a protected request clears the token and user state; network failures, timeouts and `5xx` responses do not clear a potentially valid token.
- Authenticated tip actions reuse the same bearer-aware store. A public tips view refreshes its bookmark IDs from `GET /api/tips/bookmarks`; the Saved tips view uses the paginated server response directly. Bookmark conflicts, missing resources and expiry are rendered as readable text, and a `401` clears the session through the existing auth lifecycle.
- The frontend uses the server-returned profile role only for presentation. It never decodes or trusts a JWT role claim for authorization. The backend must enforce all permissions.
- Login uses the same form for regular and administrator accounts and gives the same invalid-credentials message for unknown emails and wrong passwords. Rate limits, duplicate email conflicts, validation errors, server failures and offline/timeout states are rendered as readable text.

## Verification commands

```bash
node --test
node scripts/gridwatch-check.mjs
```

Equivalent scripts are `npm test` and `npm run check`. The tests mock API fetches, test environment selection, routing, safe rendering and contrast arithmetic, and use a temporary loopback server for static-preview checks. They do not call Render, connect to PostgreSQL, use real credentials or execute backend tests.

The consistency script checks JavaScript syntax, local module/asset existence, navigation destinations, duplicate HTML IDs, ARIA references, CSS variable references/braces, safe rendering sinks, final newlines and trailing whitespace. It is **not a full HTML/CSS validator or accessibility audit**.

### Recorded verification — 2026-12-20

- **Agent-executed automated verification:** `env OPENSSL_CONF=/dev/null node --test tests/gridwatch-api.test.js tests/gridwatch-auth.test.js tests/gridwatch-foundation.test.js` passed all **37 tests**. `env OPENSSL_CONF=/dev/null node scripts/gridwatch-check.mjs` passed across **13 JavaScript modules**. `OPENSSL_CONF=/dev/null` was used because the environment otherwise denied Node's default macOS OpenSSL configuration file.
- **Full `node --test`:** the 37 unit/API/foundation tests passed, but `tests/gridwatch-preview.test.js` could not bind its temporary loopback server in the sandbox (`listen EPERM: operation not permitted 127.0.0.1`). Therefore the full suite is not claimed as passing.
- **Student-supplied F0 evidence:** all 31 earlier frontend automated tests passed; static checks passed across 11 JavaScript modules; and `git diff --check` returned no whitespace errors. These results are student evidence and were not independently re-run by Codex for F1.
- **Student manual verification:** Desktop Home and About pages rendered correctly; the About page was tested at 390 × 844; mobile navigation worked; keyboard navigation worked; visible keyboard focus indicators were observed; local frontend-to-backend communication succeeded; the health response confirmed database connectivity; a stopped backend produced a readable connection error; and recovery succeeded after the backend restarted.
- **Agent executed:** inspected the frontend and required sibling backend documents; confirmed branch name through Git HEAD; editor diagnostics returned “No errors found” after implementation.
- **Agent limitations:** Codex did not run `git diff --check` because Git developer tooling is unavailable in this environment. No browser, screen-reader, live backend account, production API, CORS or GitHub Pages deployment check was performed. No account or production data was created.
- **Still outstanding:** browser verification of register/login/profile flows, real backend validation and error responses, responsive form layouts, comprehensive accessibility auditing and live GitHub Pages deployment/verification. No deployed success is claimed.
- **Student-supplied backend evidence only:** 92 automated tests passed; npm audit found zero vulnerabilities; PostgreSQL migrations and nine default safety tips succeeded; Render deployed commit `3a20ad1`; production health, database connectivity, CORS and administrator authentication were manually verified; external PostgreSQL access was disabled. Codex did not independently perform these checks. Older backend README/requirements deployment wording is stale relative to this evidence and was left unchanged.

### Recorded Phase F1 verification — 2026-12-21

The following results were independently performed and supplied by the student. They were not re-run by Codex.

- **Automated frontend verification:** all **38 frontend automated tests passed**; zero tests failed, were skipped or were cancelled.
- **Static verification:** checks passed across **13 JavaScript modules**.
- **Repository check:** `git diff --check` returned no whitespace errors.
- **Manual authentication/profile verification:** a new local test account registered successfully, authenticated automatically and redirected to Profile with the default Community Member role. Logout, subsequent login, profile retrieval/editing, full-name and backup-power-preference updates, refresh persistence, re-login persistence, browser-refresh session restoration, session-expiration handling, protected-profile enforcement, incorrect-password rejection with readable feedback, and authenticated/unauthenticated navigation all worked as expected.
- **Manual rendering verification:** desktop registration, login and profile pages rendered correctly. Mobile registration, login and profile layouts were tested at **390 × 844** in Safari Responsive Design Mode, including authenticated mobile navigation.

Comprehensive accessibility auditing remains outstanding. Live GitHub Pages deployment and deployed-origin asset, routing, API/CORS and browser verification also remain outstanding. No F3 or later phase is included, and no credentials or tokens are recorded.

### Recorded Phase F2 verification — 2026-12-21

- **Agent-executed focused tests:** `OPENSSL_CONF=/dev/null node --test tests/gridwatch-api.test.js tests/gridwatch-auth.test.js tests/gridwatch-foundation.test.js tests/gridwatch-outages.test.js` passed **41 tests** with zero failures, skips or cancellations. This preserves the existing 38-test F0/F1 coverage and adds four focused F2 tests.
- **Agent-executed static checks:** `OPENSSL_CONF=/dev/null node scripts/gridwatch-check.mjs` passed across **15 JavaScript modules**, including relative assets/imports, navigation, unique IDs, ARIA references, CSS tokens/braces, safe-rendering sinks, whitespace and focus/reduced-motion rules.
- **Full-suite result:** `OPENSSL_CONF=/dev/null node --test` ran 42 tests: 41 passed and the existing preview test was blocked before application assertions because the managed sandbox denied binding its temporary loopback server (`listen EPERM: operation not permitted 127.0.0.1`). The full suite is not claimed as passing.
- **Focused F2 coverage:** canonical report validation including duration zero and omission of server-owned fields; notes-only validation; recency and normalized-area helpers; protected outage endpoint methods, bearer propagation and contract-shaped write payloads; and new route resolution.
- **Student-performed verification (21 December 2026):** the student reports the full Node test suite passed **42 tests** with zero failures, skips or cancellations; static checks passed across **15 JavaScript modules**; and unstaged `git diff --check` passed. The student also verified profile-location prefilling and successful outage submission; guest feed access; sign-in requirement for confirmation; protected-route redirects; correct feed location, status, notes, duration, server timestamp, confirmation count and pending verification; matching and non-matching filters including empty results; unavailable self-confirmation; an eligible confirmation increasing the count from 0 to 1; persistence after refresh; duplicate rejection with the count remaining 1; pending administrator verification; and the correct My Area 24-hour counts and latest reported status.
- **Student mobile verification:** Safari visual checks were completed for all three F2 pages at **390 × 844**. This is targeted student evidence, not a comprehensive accessibility audit.
- **Known UX limitation:** the confirmation button reappears after refresh because the public feed does not expose the current user’s confirmation state. The backend correctly rejects the duplicate confirmation and the displayed count remains 1.
- **Outstanding:** comprehensive accessibility auditing, untested edge cases, live GitHub Pages verification, deployed-origin API/CORS checks and any browser checks not listed above remain outstanding. The student evidence does not claim F3/F4 functionality or examination marks.
- **Safety and scope:** no backend files, database records, credentials, production configuration, commits, pushes, merges or deployments were changed or created. F3/F4 features remain out of scope.

### Recorded Phase F3 verification — 2026-12-21

- **Agent-executed focused tests:** `OPENSSL_CONF=/dev/null node --test tests/gridwatch-api.test.js tests/gridwatch-auth.test.js tests/gridwatch-foundation.test.js tests/gridwatch-outages.test.js tests/gridwatch-tips.test.js` passed **47 tests** with zero failures, skips or cancellations. This includes tip filter query construction, response validation, server-owned official labels, safe bookmark identifiers, protected endpoint methods/bearer propagation, `201` bookmark response validation, `204` deletion handling through the API client, duplicate `409` preservation, expired `401` session clearing and safe rendering-source checks.
- **Agent-executed static checks:** `OPENSSL_CONF=/dev/null node scripts/gridwatch-check.mjs` passed across **17 JavaScript modules**, including relative assets/imports, navigation, unique IDs, ARIA references, CSS tokens/braces, safe-rendering sinks, whitespace and focus/reduced-motion rules.
- **Full-suite result:** `OPENSSL_CONF=/dev/null node --test` was attempted. The unit/API/foundation/outage/tip tests passed, but the existing preview test was blocked before application assertions because the managed sandbox denied binding its temporary loopback server (`listen EPERM: operation not permitted 127.0.0.1`). The full suite is not claimed as passing.
- **Scope checks:** frontend guidance, documentation and the sibling backend contract were read before API work. No backend files, schema, credentials, deployments, commits, pushes, merges or later-phase files were changed.
- **Agent limitations:** no browser, live backend account, production API/CORS, GitHub Pages, screen-reader, visual regression or manual responsive check was performed. `git diff --check` remains unavailable because macOS Git developer tooling is missing. These checks remain student verification items.

### Student-supplied Phase F3 verification — 2026-12-21

The following local verification was performed by the student. It is separate from the agent-executed results above and was not independently re-run by Codex.

#### Automated and repository checks

- Full `node --test`: **48 passed**, with **0 failed, skipped or cancelled**.
- Static consistency checks passed across **17 JavaScript modules**.
- `git diff --check` passed for tracked changes.

#### Manual F3 verification

- The public feed displayed **10 published tips** with publication timestamps and official/general indicators.
- The Safety category returned **2 tips**; generator search returned **2**; a nonmatching search returned **0**; reset restored the feed.
- Ama saved one official tip and one general tip. Both appeared in Saved Tips with saved timestamps. Removing the general tip updated both views.
- Kwame had no saved tips. Signing back in as Ama restored her remaining bookmark with its original timestamp.
- Desktop and Safari **390 × 844** mobile layouts rendered correctly.
- Logged-out direct access to `#/saved` redirected to Login with the required message, hid protected navigation and exposed no bookmarks. Public tips remained accessible with **Sign in to save** controls.

#### F5 polish items and remaining limitations

- Minor F5 polish items: raw category enum labels remain visible, and the mobile title/badge arrangement is cramped.
- Comprehensive accessibility and standards audits remain outstanding.
- Multi-page pagination, other unverified browser/API edge cases, and deployed GitHub Pages verification remain outstanding. No F4 work or deployed success is claimed.

## Exact student manual verification

1. In the frontend directory, run the two verification commands above. Record their real totals/output in [AI_LOG.md](./AI_LOG.md); investigate any failure before declaring F0 verified. Run `git diff --check` once your local Git/developer tools are available, and review the changed/untracked file list. Do not commit until you have reviewed it.
2. Run `node scripts/gridwatch-serve.mjs`. Open `http://127.0.0.1:5500/` in a modern browser. Confirm the landing page, illustration and all styles load. In DevTools Console/Network, confirm there are no missing local assets, module errors or automatic API requests.
3. Choose **Discover the project**, **Home**, and the footer's project link. Verify the URL switches between `#/about` and `#/`, the page title changes, and the main heading receives focus after a route change. Try Back/Forward and refresh `http://127.0.0.1:5500/#/about`. Visit `http://127.0.0.1:5500/#/missing` and use **Return home**.
4. Open `http://127.0.0.1:5500/gridwatchgh-frontend/#/about`, refresh, and inspect the Network panel. Confirm every asset loads under the project prefix. This tests paths only, not production API selection or live GitHub Pages hosting.
5. At widths **320, 375, 768 and 1440px**, inspect both views for clipped text, overlapping content and unintended horizontal scrolling. At mobile widths, open Menu, follow a link and check it closes. Open it again and press Escape: focus should return to Menu. Resize across the mobile breakpoint and ensure navigation remains usable.
6. Use keyboard only: Tab should reveal the skip link; Enter should focus main content without changing the route. Check all links and the connection button for visible focus. Test 200% zoom and 400% reflow, increased text size and browser reduced-motion emulation. At reduced motion the spinner should stop rotating while loading text remains visible. With a screen reader, check landmarks, headings, active navigation, menu expanded/collapsed state and live connection announcements. Turn JavaScript off and confirm the explanatory fallback is visible.
7. With your local backend already running, open About and click **Check connection**. Confirm exactly a GET to `http://localhost:3000/api/health`, no Authorization header or request body, a disabled button while pending, and a success announcement only for the expected health fields. The response must not be described as local power availability.
8. Stop the local backend or block the health request in DevTools, then check again: confirm a readable network error and an enabled retry button. Restore it and retry. Navigate Home while a request is pending and confirm cancellation/no stale update. For a reproducible timeout, delay the health response by more than 20 seconds using a browser request-interception tool against the local environment. Confirm the timeout message and recovery. Use the mocked automated suite for non-JSON/204/error-envelope cases; do not create or delete production data to trigger them.
9. When ready to deploy, publish the repository root through the approved GitHub Pages branch/folder settings (no build command or generated distribution directory). Then open `https://mr-addo.github.io/gridwatchgh-frontend/` and its `#/about` URL directly. Confirm relative assets, refresh, navigation and mobile behavior again. This implementation has not published anything or selected a deployment branch.
10. On that deployed origin, use **Check connection** and inspect that the request targets `https://gridwatchgh-backend.onrender.com/api/health`. Confirm the response is readable by the browser under the existing exact-origin CORS policy and that no credentials are sent. The frontend origin is `https://mr-addo.github.io` (the repository path is not part of an origin). If the check fails, record Network/Console evidence; do not loosen backend CORS. Allow for a cold start and retry manually. Complete the separate F1 manual verification below with a dedicated test account; do not use production data.

## F1 manual verification

The student-performed F1 verification recorded above covers local registration, authentication, profile retrieval/editing and persistence, logout/re-login, refresh restoration, expiration handling, protected navigation, readable incorrect-password feedback, desktop rendering, and mobile rendering/navigation at 390 × 844. Comprehensive accessibility auditing remains outstanding, including screen-reader, keyboard/focus, zoom/reflow, reduced-motion and broader viewport coverage. Live GitHub Pages verification also remains outstanding.

F1 uses `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/profiles/me` and `PATCH /api/profiles/me`. The remaining outage, community, advisory and administrative features are later phases. No examination marks are claimed.

See [REQUIREMENTS.md](./REQUIREMENTS.md), [AI_LOG.md](./AI_LOG.md) and [AGENTS.md](./AGENTS.md) for scope, accountability and contributor constraints.

## F3 implementation inventory

Modified: [README.md](./README.md), [REQUIREMENTS.md](./REQUIREMENTS.md), [AI_LOG.md](./AI_LOG.md), [index.html](./index.html), [gridwatch-auth.js](./assets/js/gridwatch-auth.js), [gridwatch-router.js](./assets/js/gridwatch-router.js), [gridwatch-views.js](./assets/js/gridwatch-views.js), [gridwatch-app.js](./assets/js/gridwatch-app.js), [gridwatch-components.css](./assets/css/gridwatch-components.css), [gridwatch-layout.css](./assets/css/gridwatch-layout.css), [gridwatch-check.mjs](./scripts/gridwatch-check.mjs), [gridwatch-foundation.test.js](./tests/gridwatch-foundation.test.js).

Created: [gridwatch-tips.js](./assets/js/gridwatch-tips.js) and [gridwatch-tips.test.js](./tests/gridwatch-tips.test.js).

## F2 implementation inventory

Modified: [README.md](./README.md), [REQUIREMENTS.md](./REQUIREMENTS.md), [AI_LOG.md](./AI_LOG.md), [index.html](./index.html), [gridwatch-auth.js](./assets/js/gridwatch-auth.js), [gridwatch-router.js](./assets/js/gridwatch-router.js), [gridwatch-views.js](./assets/js/gridwatch-views.js), [gridwatch-app.js](./assets/js/gridwatch-app.js), [gridwatch-components.css](./assets/css/gridwatch-components.css), [gridwatch-layout.css](./assets/css/gridwatch-layout.css), [gridwatch-check.mjs](./scripts/gridwatch-check.mjs), [gridwatch-foundation.test.js](./tests/gridwatch-foundation.test.js).

Created: [gridwatch-outages.js](./assets/js/gridwatch-outages.js) and [gridwatch-outages.test.js](./tests/gridwatch-outages.test.js).

## F1 file inventory

Modified: [README.md](./README.md), [REQUIREMENTS.md](./REQUIREMENTS.md), [AI_LOG.md](./AI_LOG.md), [index.html](./index.html), [gridwatch-router.js](./assets/js/gridwatch-router.js), [gridwatch-views.js](./assets/js/gridwatch-views.js), [gridwatch-app.js](./assets/js/gridwatch-app.js), [gridwatch-components.css](./assets/css/gridwatch-components.css), [gridwatch-layout.css](./assets/css/gridwatch-layout.css), [gridwatch-check.mjs](./scripts/gridwatch-check.mjs).

Created (23 files):

- Entry/configuration: [index.html](./index.html), [package.json](./package.json), [.nojekyll](./.nojekyll).
- Documentation: [AGENTS.md](./AGENTS.md), [AI_LOG.md](./AI_LOG.md), [REQUIREMENTS.md](./REQUIREMENTS.md).
- CSS: [gridwatch-tokens.css](./assets/css/gridwatch-tokens.css), [gridwatch-base.css](./assets/css/gridwatch-base.css), [gridwatch-components.css](./assets/css/gridwatch-components.css), [gridwatch-layout.css](./assets/css/gridwatch-layout.css).
- JavaScript: [gridwatch-config.js](./assets/js/gridwatch-config.js), [gridwatch-api.js](./assets/js/gridwatch-api.js), [gridwatch-auth.js](./assets/js/gridwatch-auth.js), [gridwatch-router.js](./assets/js/gridwatch-router.js), [gridwatch-ui.js](./assets/js/gridwatch-ui.js), [gridwatch-views.js](./assets/js/gridwatch-views.js), [gridwatch-app.js](./assets/js/gridwatch-app.js).
- Images: [gridwatch-mark.svg](./assets/images/gridwatch-mark.svg), [gridwatch-neighbourhood.svg](./assets/images/gridwatch-neighbourhood.svg).
- Tooling: [gridwatch-check.mjs](./scripts/gridwatch-check.mjs), [gridwatch-serve.mjs](./scripts/gridwatch-serve.mjs).
- Tests: [gridwatch-api.test.js](./tests/gridwatch-api.test.js), [gridwatch-auth.test.js](./tests/gridwatch-auth.test.js), [gridwatch-foundation.test.js](./tests/gridwatch-foundation.test.js), [gridwatch-preview.test.js](./tests/gridwatch-preview.test.js).

Recommended commit message after student verification: `feat(frontend): add authentication and profile management`.
