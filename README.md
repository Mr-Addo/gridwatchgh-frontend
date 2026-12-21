# GridWatch GH — Frontend

Community electricity outage reporting, monitoring and safety advisory application for Ghana. A Level 300 Computer Science Web Technologies examination project.

**Current phase: F5 — Styling, accessibility and final polish.** F0's landing page, F1 account/profile functionality, F2 power-reporting functionality, F3 safety tips/bookmarks, F4 administration and the final deployed verification remain available. F5 refines the independently branded visual system, grouped navigation, responsive layouts, category presentation and accessibility foundations without changing the API contract. Comprehensive accessibility and selected edge cases remain limitations; they are not claimed as complete.

- Frontend repository: <https://github.com/Mr-Addo/gridwatchgh-frontend>
- Backend repository: <https://github.com/Mr-Addo/gridwatchgh-backend>
- Live frontend: <https://mr-addo.github.io/gridwatchgh-frontend/>
- Live backend API: <https://gridwatchgh-backend.onrender.com/api>
- Final documentation branch: `docs/final-submission`.

## Technologies and repositories

- **Frontend:** semantic HTML5, CSS3, vanilla JavaScript ES modules, Fetch, CSS Grid and Node.js built-in test tooling. No framework, build step or runtime dependency is required.
- **Backend:** Node.js, Express, PostgreSQL, JWT bearer authentication, bcrypt, Helmet, exact-origin CORS and Supertest-based tests. Backend details are maintained in the sibling repository.
- **Repositories:** [frontend GitHub repository](https://github.com/Mr-Addo/gridwatchgh-frontend) and [backend GitHub repository](https://github.com/Mr-Addo/gridwatchgh-backend).

## Run locally

Use Node.js 24 or newer for development tools and tests. The website itself only needs a modern browser with ES modules, Fetch, AbortController and CSS Grid. There are **no npm dependencies and no build step**; installation is unnecessary.

In a terminal opened in this frontend repository:

```bash
node scripts/gridwatch-serve.mjs
```

Open <http://127.0.0.1:5500/>. Stop the preview with Ctrl+C. `npm start` is an equivalent optional convenience command. The preview binds only to loopback, serves public HTML/assets, and does not proxy or alter the backend.

To exercise the GitHub Pages directory structure locally, open <http://127.0.0.1:5500/gridwatchgh-frontend/>. This still selects the local API because environment selection uses the hostname.

The landing and About views work with the backend offline. To test a successful local connection, account flow, outage flow, tips/bookmarks or administration, run the existing backend separately at `http://localhost:3000`; follow its own README and private configuration. This frontend does not run migrations, seeds or backend commands. Use port **5500** for the frontend, which matches the backend's documented development CORS origins. Do not open the HTML using `file://`; browsers restrict ES modules and requests on that scheme.

### Demonstration accounts

The following are production demonstration identities only:

- `demo.resident1.gridwatch@example.com`
- `demo.resident2.gridwatch@example.com`
- `admin.gridwatch@example.com`

Passwords are provided privately through KOSI during examination submission and are intentionally not documented here. These production accounts must not be copied into local configuration. Local verification should use separate local test accounts and the locally running backend; no local passwords, tokens or secrets are stored in this repository.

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
| [gridwatch-admin.js](./assets/js/gridwatch-admin.js) | Administrative filters, positive identifiers, advisory payload validation and server-response shape checks |
| [gridwatch-router.js](./assets/js/gridwatch-router.js) | Hash resolution and hashchange lifecycle |
| [gridwatch-ui.js](./assets/js/gridwatch-ui.js) | Text-only DOM helpers, status labels, messages and reusable states |
| [gridwatch-views.js](./assets/js/gridwatch-views.js) | Trusted template rendering, authentication/profile views, public feeds, protected community views, and admin dashboard/moderation/advisory views |
| [gridwatch-app.js](./assets/js/gridwatch-app.js) | Initialization, session restoration, authenticated navigation, logout, mobile menu, page title and focus management |
| [gridwatch-serve.mjs](./scripts/gridwatch-serve.mjs) | Dependency-free local static preview |
| [gridwatch-check.mjs](./scripts/gridwatch-check.mjs) | Lightweight source consistency checks |
| [tests/](./tests/) | Node built-in isolated tests |

The supported routes are `#/` (home), `#/about`, `#/register`, `#/login`, `#/profile`, public `#/updates` and `#/tips`, protected `#/report`, `#/my-area` and `#/saved`, and admin-only `#/admin`, `#/admin/outages` and `#/admin/tips`. `#/outages` and `#/summary` are compatibility aliases for the updates and area-summary views. Unknown hashes show a recovery view with a working home link. All assets and module imports are relative, so refresh and browser back/forward do not require server-side route rewriting. A `.nojekyll` marker keeps this a plain static deployment. No service worker or external CDN/font dependency is introduced.

### Design system and accessibility

- The F5 palette uses royal indigo `#303087`, deep navy `#1E1B4B`, golden yellow `#FACC15`, white `#FFFFFF`, off-white `#F8FAFC`, slate grey `#475569`, success `#166534`, danger `#B91C1C` and warning `#B45309`. Local system fonts and an original SVG neighbourhood illustration avoid external requests. The lightning-bolt mark and GridWatch GH layout remain independently branded; no ECG logo, layout or affiliation is implied.
- Amber is used with navy text. Status text uses darker green/red/amber on pale backgrounds, with an explicit label as well as color. The canonical values remain `POWER_ON`, `OUTAGE`, `LOW_VOLTAGE`.
- Reusable component classes live in the component stylesheet. F1 forms pair every control ID with `label[for]`, associate help/error text via `aria-describedby`, and set `aria-invalid` after validation.
- Future tables must use a caption, column/row header `scope`, and a labelled `.table-scroll` wrapper with `tabindex="0"` when horizontal scrolling is needed. These patterns still need browser verification when actual forms/tables are introduced.
- Skip link, landmarks, logical headings, 44px-or-larger main controls, visible focus, active-page indication, mobile menu state and Escape handling, route-change heading focus, and reduced-motion rules are implemented.
- Connection results update an existing polite live region. Pending checks disable duplicate activation and show loading text. Leaving About aborts a pending request and prevents stale UI updates.
- Tip cards render published server content as text nodes, show the server-owned `isOfficial` value without inference, expose labelled bookmark controls, and use explicit loading, success, error and empty states.
- Admin cards render report and advisory values as text nodes, preserve the separate community-confirmation and verification states, expose explicit removal confirmation, and provide loading, empty, error and stale-response handling.
- F5 groups navigation into Explore, Community and Administration; keeps the wordmark together; switches to an accessible menu before desktop navigation becomes crowded; and keeps existing hash destinations, active-link states, guards and role visibility.
- F5 presents supported tip categories as readable labels such as “Outage planning” and “Backup power” while preserving the exact server category value in filter and advisory payloads. The administrator category input uses common suggestions without rejecting other non-empty backend-valid values. Server-returned area strings are display-normalized only where presented; matching semantics and stored data are unchanged.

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

F4 integrates protected **GET `/api/admin/metrics`**, **GET `/api/admin/outages`**, **PATCH `/api/admin/outages/:id/verify`**, **DELETE `/api/admin/outages/:id`**, **GET/POST `/api/admin/tips`** and **PATCH `/api/admin/tips/:id`**. Admin routes use the authenticated profile's server-returned `role` for visibility and route presentation; backend authorization remains authoritative. Metrics display the returned `totalReports`, `registeredUsers`, `activeOutageAreaCount`, `activeOutageAreas` and fixed `windowHours: 24` without client recalculation. Moderation supports the contract filters, server pagination, removed history, explicit removal confirmation and `204` handling. New advisory payloads contain only `title`, `content`, `category` and `isPublished` (default `false`); existing advisory edits contain only the allowed editable fields and preserve server-owned status, identifiers, timestamps and audit data.

### Session and security decisions

- A successful register/login response establishes the in-memory authenticated user and stores only the JWT in `sessionStorage` under the module-owned key `gridwatchgh.auth.token`. `sessionStorage` keeps the session scoped to a browser tab and is cleared when that tab's storage context ends; it does not provide XSS protection because JavaScript can read it. Strong output encoding, no HTML injection sinks, no credential logging and backend authorization remain required safeguards.
- On refresh, a stored token is validated with **GET `/api/profiles/me`**. A `401` from a protected request clears the token and user state; network failures, timeouts and `5xx` responses do not clear a potentially valid token.
- Authenticated tip actions reuse the same bearer-aware store. A public tips view refreshes its bookmark IDs from `GET /api/tips/bookmarks`; the Saved tips view uses the paginated server response directly. Bookmark conflicts, missing resources and expiry are rendered as readable text, and a `401` clears the session through the existing auth lifecycle.
- The frontend uses the server-returned profile role only for presentation. It never decodes or trusts a JWT role claim for authorization. The backend must enforce all permissions.
- Login uses the same form for regular and administrator accounts and gives the same invalid-credentials message for unknown emails and wrong passwords. Rate limits, duplicate email conflicts, validation errors, server failures and offline/timeout states are rendered as readable text.
- Admin requests reuse the bearer-aware auth store. A `401` clears the tab session and redirects to Login; a `403` stays a readable permission error without exposing admin content. Guest and community direct hashes are redirected before admin views render, and admin navigation is hidden unless the authoritative profile role is `admin`.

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

This historical F1 record predates the final deployment verification below. Comprehensive accessibility auditing remains outstanding; no credentials or tokens are recorded.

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

### Recorded Phase F4 verification — 2026-12-21

- **Agent-executed focused tests:** `OPENSSL_CONF=/dev/null node --test tests/gridwatch-admin.test.js tests/gridwatch-api.test.js tests/gridwatch-auth.test.js tests/gridwatch-foundation.test.js tests/gridwatch-outages.test.js tests/gridwatch-tips.test.js` passed **52 tests** with zero failures, skips or cancellations. The new F4 tests cover administrative filters and false-valued query parameters, pagination shape checks, positive identifier rejection, new/edit advisory payloads, endpoint methods and bearer propagation, `204` removal, authoritative metrics/verification responses, `401` session clearing, `403` retention and safe rendering/role-route source checks.
- **Agent-executed static checks:** `OPENSSL_CONF=/dev/null node scripts/gridwatch-check.mjs` passed across **19 JavaScript modules**, including relative imports, navigation, unique IDs, ARIA references, CSS tokens/braces, safe-rendering sinks, whitespace and focus/reduced-motion rules.
- **Full-suite result:** `OPENSSL_CONF=/dev/null node --test` ran **53 tests**: **52 passed** and the existing preview test was blocked before application assertions because the managed sandbox denied its temporary loopback bind (`listen EPERM: operation not permitted 127.0.0.1`). The full suite is not claimed as passing.
- **Additional requested checks:** exact `node --test` and `node scripts/gridwatch-check.mjs` were also attempted; this environment's Node process requires `OPENSSL_CONF=/dev/null` because its default macOS OpenSSL configuration access is denied. `git diff --check` and explicit new-file whitespace/EOF checks are recorded separately after execution.
- **Scope:** no backend files, credentials, deployment configuration, database records, commits, pushes, merges, deployments or F5 work were performed. Backend authorization remains authoritative and no live API/browser/manual verification was performed by Codex.

#### F4 manual acceptance steps

Student local-backend verification for the supported F4 flows is recorded below. The following steps remain useful for independent reproduction and for the outstanding checks.

With the documented backend running and a dedicated administrator account, verify:

1. A guest opening `#/admin`, `#/admin/outages` or `#/admin/tips` is sent to Login; a community account opening those hashes is sent Home with a readable administrator-access message; admin navigation appears only for an administrator profile.
2. Dashboard requests exactly `GET /api/admin/metrics`, shows the server-returned four metrics and active areas, keeps the fixed 24-hour label, and does not change values by counting cards locally.
3. Moderation filters map to `city`, `neighborhood`, `status`, `verificationStatus`, `includeRemoved`, `page` and `limit`; removed history is opt-in; cards show reporter, timestamps, notes, confirmation count and separate verification/removal state; verify and remove refresh the list from the server; duplicate/repeated actions are disabled or reported safely; removal requires explicit confirmation and succeeds only for `204`.
4. Advisory filters map to `category`, `search`, `published`, `page` and `limit`; new advisories default to unpublished and Network inspection shows no `id`, timestamps, `isOfficial` or audit fields; official existing tips can be edited and published/unpublished, while non-official tips remain read-only.
5. Force backend `401` and `403` responses with a test setup and confirm session clearing/redirect for `401`, readable permission feedback for `403`, no stale card replacement after route changes, keyboard access, responsive layouts at 320/375/768/1440px, screen-reader labels, 200% zoom, 400% reflow and reduced motion.

### Student-supplied Phase F4 verification — 2026-12-21

This evidence was performed by the student against the local backend and is separate from the agent-executed results above. It was not independently re-run by Codex.

#### Automated and repository checks

- `node --test`: **53 passed**, with **0 failed, skipped or cancelled**.
- `node scripts/gridwatch-check.mjs`: passed across **19 JavaScript modules**.
- `git diff --check`: passed.
- The earlier agent run remains recorded accurately: the managed sandbox blocked the preview test's loopback bind with `listen EPERM`, and the exact Node commands also encountered denied access to the default macOS OpenSSL configuration. Those limitations do not apply to the successful student-run results above.

#### Manual local-backend verification

- **Authentication and navigation:** administrator login displayed the correct server profile role; all three administrator pages were accessible to an administrator, denied to a community user and redirected unauthenticated guests to Login.
- **Dashboard:** server-derived metrics initially showed 1 report, 4 registered users, 1 active outage area, Accra, East Legon, and the fixed 24-hour window. After removal they showed 0 reports, 4 registered users and 0 active outage areas.
- **Report moderation:** a pending report was verified; its community confirmation count stayed at 1 and the public feed displayed administrator verification. Removal required confirmation, soft removal excluded the report from the public feed, and removed-report history returned two historical reports with verification and removal details.
- **Advisory management:** existing official advisories were editable and general educational tips were read-only. A new unpublished official advisory was created, its title/category/content were edited, `createdAt` was preserved and `updatedAt` changed. Publishing made it publicly searchable; it was bookmarked successfully; unpublishing excluded it from public search and Saved Tips. The test advisory was left unpublished.
- **Responsive inspection:** administrator navigation, dashboard, moderation filters, removed-report cards, advisory creation, filtering and editing forms were inspected on desktop and Safari mobile at **390 × 844**. After resetting and applying filters, removed-report history returned two reports on mobile. No blocking layout issue was observed in the supplied evidence.

#### Non-blocking F5 polish items and remaining limitations

- Crowded desktop administrator navigation and wrapping brand.
- Excessively long expanded mobile administrator menu.
- Raw category enum labels and inconsistent free-text categories.
- Cramped mobile advisory title and badge layout.
- Dropdown sizing and spacing consistency.
- Presentation of lowercase server-returned area names.
- Planned ECG-inspired colour palette, while preserving independent GridWatch branding, accessibility and existing functionality.
- Previously recorded F2/F3 polish items remain in their phase records, including the F2 confirmation-button reappearance after refresh and the F3 category/title-badge presentation notes.
- Comprehensive accessibility and standards audits, multi-page pagination, live API error paths and deployed GitHub Pages verification remain outstanding. No independent Codex browser/live-backend verification is claimed.

### Final F5 visual and content refinement — 2026-12-21

- Updated stale public-facing copy on Home, About the Project and Profile so implemented F0–F4 capabilities are described in the present tense while retaining the academic disclaimer and genuine live-provider limitation.
- Changed the Home feature section to a balanced `grid--two` layout: two columns on desktop and one column below 48rem, while preserving all four cards, content and links.
- Standardized native select controls to the existing 48px form-control rhythm with consistent padding and line-height. Native appearance and keyboard interaction remain unchanged.
- Preserved the accepted F5 palette, independent lightning-bolt branding and grouped navigation; no API, authentication, authorization or business logic changed.
- Verification: `env OPENSSL_CONF=/dev/null node --test` passed all 54 tests when rerun with loopback access, and `env OPENSSL_CONF=/dev/null node scripts/gridwatch-check.mjs` passed across 19 JavaScript modules. Remaining manual browser/Safari limitations are recorded in [AI_LOG.md](./AI_LOG.md).

### Student-supplied Phase F5 local verification — 21 December 2026

I completed the local F5 verification against the frontend and local backend. This evidence is separate from Codex's implementation and automated checks.

- I verified the navy and golden-yellow visual identity, the balanced desktop 2 × 2 homepage feature grid, the mobile single-column layout, updated Home/About/Profile content, consistent native select sizing in Safari, grouped navigation, visible keyboard focus and mobile layouts at **390 × 844**.
- I confirmed public pages, backend connectivity, authentication, session persistence, safety-tip filtering and bookmarks. I also confirmed basic keyboard navigation and dropdown interaction.
- As Kwame in Accra, East Legon, I submitted a simulated outage report. I verified report filtering, prevention of self-confirmation and duplicate confirmation, and persistence of the community confirmation.
- The area summary returned **1 report, 1 outage, 0 power-available reports and 0 low-voltage reports**, with **1 community confirmation** and pending administrator verification.
- I verified administrator dashboard metrics, report verification, soft removal and retained moderation history; advisory category filtering, publication and unpublication; and all three administrator routes under administrator, community-user and logged-out sessions.
- I restored the local public feed to **0 reports** and public safety tips to **10 published items**.
- I ran the full frontend suite: **54/54 tests passed**. The earlier sandbox loopback restriction blocked the preview test before assertions; the approved rerun with loopback access resolved that environment limitation. Static consistency checks passed across **19 JavaScript modules**.

These results mark F5-01 through F5-04, F5-06, F5-07 and F5-08 as locally verified. F5-05 is verified for the observed basic keyboard/focus and responsive accessibility behaviors, but this does not establish comprehensive WCAG or screen-reader compliance.

Known limitations in this local-only record remain: the confirmation action can reappear after refresh because the public feed does not expose user-scoped confirmation state; comprehensive WCAG and screen-reader testing, broader browser and zoom testing, live API edge cases and pagination testing remain unverified. The final production deployment and checks are recorded in the submission section above.

## Final examination submission record — 21 December 2026

GridWatch GH is my Level 300 CS3139 Web Technologies examination project at Academic City University. The final local and production evidence below supplements the dated implementation history that follows. Earlier phase entries retain their historical state at the time they were written; the final record is authoritative for the completed submission checks.

### Question 1 feature checklist

- [x] Public project landing page and About the Project information.
- [x] Registration, login, profile editing, session persistence and protected routes.
- [x] Community outage reporting with public feed, filtering and server timestamps.
- [x] Community confirmation rules, duplicate prevention and 24-hour area summaries.
- [x] Published safety-tip filtering/search and authenticated bookmarks with account isolation.
- [x] Administrator authentication, dashboard metrics, report verification/removal/history and advisory management.
- [x] Independent GridWatch branding, grouped navigation, responsive layouts and presentational category labels.
- [x] GitHub Pages frontend deployment and Render backend integration verified in production.

This checklist records implemented functionality, not a claim of comprehensive WCAG compliance, exhaustive browser compatibility or unrestricted production readiness.

### Final production verification

On 21 December 2026, I configured GitHub Pages to deploy from `main` and the repository root, with HTTPS enforced. The initial Pages build and deployment workflow succeeded. I verified the deployed site in desktop Safari and at a simulated **390 × 844** mobile viewport; navigation, refreshes, responsive layouts and relative assets worked as expected.

The live About connection check succeeded. The Render health endpoint returned HTTP `200` with `status: ok` and `database: connected`. The permitted GitHub Pages origin returned HTTP `200` with the correct CORS header, while a disallowed origin returned HTTP `403`.

I completed production checks for registration, login, profile persistence, protected routes, outage reporting, public feed filters, confirmations, area summaries, safety-tip filtering/search, bookmarks and account isolation. I also verified administrator authentication, dashboard metrics, report verification/removal/history, advisory creation/editing/publication/unpublication and final public/mobile browser behavior. The production demonstration report used a fictional area and was explicitly labelled as simulated academic testing.

Final production dataset:

- 3 registered users.
- 0 public outage reports and 0 active outage areas.
- 9 published safety tips and 10 total administrator tips/advisories.
- 1 unpublished advisory.
- 1 removed demonstration report retained in moderation history.
- Resident One has 0 bookmarks; Resident Two has 1 bookmark.

### Final testing results

- Frontend main commit: `617fd13`.
- Backend main commit: `3a20ad1`.
- These are the verified application baseline commits; forthcoming documentation-branch commits are separate and contain documentation only.
- Frontend automated tests: **54/54 passed**.
- Backend automated tests: **92/92 passed**.
- Backend `npm audit`: **0 reported vulnerabilities**.
- Frontend static checker: passed across **19 JavaScript modules**.
- Both repositories passed Git whitespace checks and were clean before the documentation branches were created.

The frontend test history distinguishes the initial sandbox loopback restriction from the approved successful rerun: the first attempt blocked the preview test before assertions, while the rerun with loopback access passed all 54 tests. The backend final documentation changes were subsequently verified personally with 92/92 tests, zero reported audit vulnerabilities and passing `git diff --check`.

### AI Accountability & Attribution

I made the project, design and submission decisions and personally performed the local and production verification described above. ChatGPT/Codex assisted with implementation analysis, frontend code and test/documentation support. I reviewed the generated work against the examination requirements, backend contract and running application; AI assistance does not replace my responsibility for the submitted result. The detailed contribution record, evidence separation and limitations are in [AI_LOG.md](./AI_LOG.md).

During development, I noticed that the four homepage feature cards would look more balanced in a two-column layout on desktop screens. I chose a 2×2 arrangement while keeping the cards stacked vertically on smaller screens to maintain readability and ease of navigation. This helped me understand how responsive design can improve both the visual appearance and usability of a website.

This was my own design decision. Codex assisted with the CSS implementation, and I personally verified the resulting desktop and mobile layouts.

### Final limitations

The confirmation button can reappear after refresh because the public feed does not expose user-scoped confirmation state; duplicate prevention remains server-authoritative. Comprehensive WCAG and screen-reader testing, broader browser and zoom/reflow testing, unverified live API edge cases, pagination testing and remaining hosting/platform constraints are still limitations. The available production evidence does not establish full accessibility compliance, exhaustive browser compatibility or complete production readiness.

## Recorded Phase F5 implementation and verification — 2026-12-21

### Implementation report

- Updated [gridwatch-tokens.css](./assets/css/gridwatch-tokens.css), [gridwatch-base.css](./assets/css/gridwatch-base.css), [gridwatch-components.css](./assets/css/gridwatch-components.css) and [gridwatch-layout.css](./assets/css/gridwatch-layout.css) with the requested indigo/navy/yellow design tokens, semantic status colors, dark-surface tokens, consistent control states, clearer focus treatment, card wrapping, metric spacing, form/action sizing and reduced-motion-compatible behavior.
- Updated [index.html](./index.html), [gridwatch-app.js](./assets/js/gridwatch-app.js) and [gridwatch-mark.svg](./assets/images/gridwatch-mark.svg) for grouped Explore/Community/Administration navigation, a non-wrapping wordmark, a wider crowding breakpoint, common category suggestions and the independent lightning-bolt palette.
- Added [categoryLabel](./assets/js/gridwatch-ui.js:24) and used it in [gridwatch-views.js](./assets/js/gridwatch-views.js:318) for public and administrator advisory cards. This changes presentation only; API query and write normalization remains unchanged.
- Added a focused category-label regression test in [gridwatch-foundation.test.js](./tests/gridwatch-foundation.test.js).

### Agent-executed checks

- `env OPENSSL_CONF=/dev/null node --test`: **54 tests**, **53 passed**, **1 blocked before assertions**. The existing preview test could not bind its temporary loopback server in the managed sandbox (`listen EPERM: operation not permitted 127.0.0.1`). The full suite is therefore not claimed as passing.
- `env OPENSSL_CONF=/dev/null node scripts/gridwatch-check.mjs`: passed across **19 JavaScript modules**; relative imports/assets, navigation, unique IDs, ARIA references, CSS tokens/braces, safe-rendering sinks, whitespace, focus and reduced-motion checks passed.
- Editor diagnostics: no errors found in the changed HTML/JavaScript files.
- Token contrast arithmetic: the existing automated token pairs passed. Additional calculated pairs were checked for navy on golden yellow (**10.44:1**), white on navy (**15.99:1**), white on indigo (**11.06:1**), indigo on its pale info surface (**9.89:1**), muted on white (**7.58:1**) and semantic status colors on their pale surfaces (success **6.81:1**, danger **5.91:1**, warning **4.84:1**). These lightweight calculations do not replace browser and assistive-technology review.
- Browser smoke check: the existing local preview server rendered Home/About; grouped mobile navigation expanded and closed; route-change heading focus was observed; and `document.documentElement.scrollWidth` matched the viewport at **320, 390, 768, 1024 and 1440px**. This was not a live-backend, screen-reader or standards-validator audit.
- No backend files, API contract, database, credentials, deployment, commit, push or merge were changed. No live backend account, GitHub Pages origin, screen-reader or comprehensive standards check was performed by Codex.

### Remaining limitations

- The public outage feed still does not expose a user’s prior confirmation state. After refresh, the confirmation action can reappear; only the authoritative duplicate `409` response confirms that the current request was already recorded. The UI does not infer persistent per-user state from report counts.
- Comprehensive WCAG/standards auditing, screen-reader testing, zoom/reflow testing, live `401`/`403`/`409` and network-path checks, multi-page pagination, deployed GitHub Pages/API/CORS checks and the preview server test remain for student/browser verification.

### Student manual verification checklist

1. Run `node --test`, `node scripts/gridwatch-check.mjs` and `git diff --check` locally with the available Git developer tools; record the real output separately from this agent run.
2. At approximately **320, 390, 768, 1024 and 1440 CSS px**, inspect Home, About, Profile, Updates, Report, My area, Tips, Saved Tips, Dashboard, Moderation and Advisory Management for clipping, overlap, horizontal scrolling and readable hierarchy.
3. Confirm guest, community and administrator navigation group visibility; active links; direct-hash route guards; keyboard menu operation; Escape focus return; and preserved destinations at both expanded and collapsed navigation widths.
4. Check keyboard-only focus, heading order, labels/descriptions, invalid states, live status text, touch targets, 200% zoom, 400% reflow and reduced-motion behavior with a screen reader where available.
5. Confirm category cards show readable labels, while Network inspection shows exact backend category values and otherwise valid custom categories remain accepted. Confirm lowercase area presentation does not change filter matching.
6. With a dedicated local account and administrator account, repeat the existing F1–F4 acceptance flows, including public routes, authentication, profile, reports, confirmations, summaries, tips, bookmarks, metrics, moderation, advisory management and role protection. Verify duplicate confirmations rely on the server response and do not claim inferred state.

## Exact student manual verification

1. In the frontend directory, run the two verification commands above. Record their real totals/output in [AI_LOG.md](./AI_LOG.md); investigate any failure before declaring F0 verified. Run `git diff --check` once your local Git/developer tools are available, and review the changed/untracked file list. Do not commit until you have reviewed it.
2. Run `node scripts/gridwatch-serve.mjs`. Open `http://127.0.0.1:5500/` in a modern browser. Confirm the landing page, illustration and all styles load. In DevTools Console/Network, confirm there are no missing local assets, module errors or automatic API requests.
3. Choose **Discover the project**, **Home**, and the footer's project link. Verify the URL switches between `#/about` and `#/`, the page title changes, and the main heading receives focus after a route change. Try Back/Forward and refresh `http://127.0.0.1:5500/#/about`. Visit `http://127.0.0.1:5500/#/missing` and use **Return home**.
4. Open `http://127.0.0.1:5500/gridwatchgh-frontend/#/about`, refresh, and inspect the Network panel. Confirm every asset loads under the project prefix. This tests paths only, not production API selection or live GitHub Pages hosting.
5. At widths **320, 375, 768 and 1440px**, inspect both views for clipped text, overlapping content and unintended horizontal scrolling. At mobile widths, open Menu, follow a link and check it closes. Open it again and press Escape: focus should return to Menu. Resize across the mobile breakpoint and ensure navigation remains usable.
6. Use keyboard only: Tab should reveal the skip link; Enter should focus main content without changing the route. Check all links and the connection button for visible focus. Test 200% zoom and 400% reflow, increased text size and browser reduced-motion emulation. At reduced motion the spinner should stop rotating while loading text remains visible. With a screen reader, check landmarks, headings, active navigation, menu expanded/collapsed state and live connection announcements. Turn JavaScript off and confirm the explanatory fallback is visible.
7. With your local backend already running, open About and click **Check connection**. Confirm exactly a GET to `http://localhost:3000/api/health`, no Authorization header or request body, a disabled button while pending, and a success announcement only for the expected health fields. The response must not be described as local power availability.
8. Stop the local backend or block the health request in DevTools, then check again: confirm a readable network error and an enabled retry button. Restore it and retry. Navigate Home while a request is pending and confirm cancellation/no stale update. For a reproducible timeout, delay the health response by more than 20 seconds using a browser request-interception tool against the local environment. Confirm the timeout message and recovery. Use the mocked automated suite for non-JSON/204/error-envelope cases; do not create or delete production data to trigger them.
9. **Completed on 21 December 2026:** I configured GitHub Pages to deploy the repository root from `main`, then opened the live Home/About routes and confirmed relative assets, refresh, navigation and mobile behavior.
10. **Completed on 21 December 2026:** I used **Check connection** on the deployed origin and verified the Render health response, exact-origin CORS behavior and absence of credentials. The frontend origin is `https://mr-addo.github.io` (the repository path is not part of an origin). The separate production checks are summarized in the final examination submission record above.

## F1 manual verification

The student-performed F1 verification recorded above covers local registration, authentication, profile retrieval/editing and persistence, logout/re-login, refresh restoration, expiration handling, protected navigation, readable incorrect-password feedback, desktop rendering, and mobile rendering/navigation at 390 × 844. Comprehensive accessibility auditing remains outstanding, including screen-reader, keyboard/focus, zoom/reflow, reduced-motion and broader viewport coverage. The final GitHub Pages verification is recorded in the submission section above.

F1 uses `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/profiles/me` and `PATCH /api/profiles/me`. The remaining outage, community, advisory and administrative features are later phases. No examination marks are claimed.

See [REQUIREMENTS.md](./REQUIREMENTS.md), [AI_LOG.md](./AI_LOG.md) and [AGENTS.md](./AGENTS.md) for scope, accountability and contributor constraints.

## F4 implementation inventory

Modified: [README.md](./README.md), [REQUIREMENTS.md](./REQUIREMENTS.md), [AI_LOG.md](./AI_LOG.md), [index.html](./index.html), [gridwatch-auth.js](./assets/js/gridwatch-auth.js), [gridwatch-router.js](./assets/js/gridwatch-router.js), [gridwatch-views.js](./assets/js/gridwatch-views.js), [gridwatch-app.js](./assets/js/gridwatch-app.js), [gridwatch-components.css](./assets/css/gridwatch-components.css), [gridwatch-layout.css](./assets/css/gridwatch-layout.css), [gridwatch-check.mjs](./scripts/gridwatch-check.mjs).

Created: [gridwatch-admin.js](./assets/js/gridwatch-admin.js) and [gridwatch-admin.test.js](./tests/gridwatch-admin.test.js).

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
