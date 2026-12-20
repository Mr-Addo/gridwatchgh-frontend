# GridWatch GH — Frontend

Community electricity outage reporting, monitoring and safety advisory application for Ghana. A Level 300 Computer Science Web Technologies examination project.

**Current phase: F0 — Frontend Foundation and Visual Design System.** The landing page, project information, hash navigation and optional read-only service check are implemented. Accounts, profiles, reports, confirmations, safety-tip feeds, bookmarks and administrative dashboards are not implemented in this frontend yet. No live power data or invented statistics appear in F0.

- Frontend repository: <https://github.com/Mr-Addo/gridwatchgh-frontend>
- Backend repository: <https://github.com/Mr-Addo/gridwatchgh-backend>
- Planned frontend deployment: <https://mr-addo.github.io/gridwatchgh-frontend/>
- Working branch supplied by the student and confirmed by reading local Git HEAD: `feature/f0-gridwatch-frontend`.

## Run locally

Use Node.js 24 or newer for development tools and tests. The website itself only needs a modern browser with ES modules, Fetch, AbortController and CSS Grid. There are **no npm dependencies and no build step**; installation is unnecessary.

In a terminal opened in this frontend repository:

```bash
node scripts/gridwatch-serve.mjs
```

Open <http://127.0.0.1:5500/>. Stop the preview with Ctrl+C. `npm start` is an equivalent optional convenience command. The preview binds only to loopback, serves public HTML/assets, and does not proxy or alter the backend.

To exercise the GitHub Pages directory structure locally, open <http://127.0.0.1:5500/gridwatchgh-frontend/>. This still selects the local API because environment selection uses the hostname.

The landing and About views work with the backend offline. To test a successful local connection, the student must independently have the existing backend running at `http://localhost:3000`; follow its own README and private configuration. F0 does not run migrations, seeds or backend commands. Use port **5500** for the frontend, which matches the backend's documented development CORS origins. Do not open the HTML using `file://`; browsers restrict ES modules and requests on that scheme.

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
| [gridwatch-router.js](./assets/js/gridwatch-router.js) | Hash resolution and hashchange lifecycle |
| [gridwatch-ui.js](./assets/js/gridwatch-ui.js) | Text-only DOM helpers, status labels, messages and reusable states |
| [gridwatch-views.js](./assets/js/gridwatch-views.js) | Trusted template rendering and cancellable service check |
| [gridwatch-app.js](./assets/js/gridwatch-app.js) | Initialization, mobile menu, active navigation, page title and focus management |
| [gridwatch-serve.mjs](./scripts/gridwatch-serve.mjs) | Dependency-free local static preview |
| [gridwatch-check.mjs](./scripts/gridwatch-check.mjs) | Lightweight source consistency checks |
| [tests/](./tests/) | Node built-in isolated tests |

The two public routes are `#/` (home) and `#/about` (project explanation and service connection). Unknown hashes show a recovery view with a working home link. All assets and module imports are relative, so refresh and browser back/forward do not require server-side route rewriting. A `.nojekyll` marker keeps this a plain static deployment. No service worker or external CDN/font dependency is introduced.

### Design system and accessibility

- Deep navy `#0F172A`, amber `#F59E0B`, light slate `#F8FAFC`; local system fonts and an original SVG neighbourhood illustration avoid external requests.
- Amber is used with navy text. Status text uses darker green/red/amber on pale backgrounds, with an explicit label as well as color. The canonical values remain `POWER_ON`, `OUTAGE`, `LOW_VOLTAGE`.
- Reusable component classes live in the component stylesheet. Forms and tables are foundations for later phases; no fake submissions or empty dashboards are exposed.
- Future forms must pair every control ID with `label[for]`, associate help/error text via `aria-describedby`, and set `aria-invalid` after validation. Use `.form-field`, `.form-control`, `.form-help` and `.form-error`.
- Future tables must use a caption, column/row header `scope`, and a labelled `.table-scroll` wrapper with `tabindex="0"` when horizontal scrolling is needed. These patterns still need browser verification when actual forms/tables are introduced.
- Skip link, landmarks, logical headings, 44px-or-larger main controls, visible focus, active-page indication, mobile menu state and Escape handling, route-change heading focus, and reduced-motion rules are implemented.
- Connection results update an existing polite live region. Pending checks disable duplicate activation and show loading text. Leaving About aborts a pending request and prevents stale UI updates.

### API dependency and client behavior

The sibling [API_CONTRACT.md](../gridwatchgh-backend/API_CONTRACT.md) is authoritative. Read it before introducing later feature integrations; do not copy a competing contract here. The backend's CommonJS convention applies only to the backend. Frontend ES modules are required by this project's scope.

| Browser hostname | API base |
| --- | --- |
| `localhost`, `127.0.0.1`, IPv6 loopback | `http://localhost:3000/api` |
| `mr-addo.github.io` and other non-loopback hosts | `https://gridwatchgh-backend.onrender.com/api` |

Configuration is public and immutable per initialization. It contains no credentials. There is no query-string API override or token persistence. Unknown preview hosts use Render; use loopback for local development.

The client accepts paths relative to the configured API base, such as `/health`, with query parameters passed separately. It unwraps `{ "data": ... }`, returns `null` for HTTP 204, and throws `ApiError` with `code`, `status` and a message. Server error codes/messages are preserved as data and must be rendered as text. Invalid success envelopes, unreadable responses, non-JSON proxy errors, network/CORS failures, cancellation and timeouts are handled separately. HTTP error status is preserved when available; transport failures have status `0`.

Requests time out after **20 seconds**, including response body reading. There are no automatic retries, to avoid duplicating future write actions. A cold Render service may need a second manually triggered check. Browser CORS failures and offline failures are both surfaced as network errors; inspect DevTools for the actual cause. Redirects are rejected, cookies are omitted, and bearer tokens can be supplied per request in later phases. No token is currently generated, embedded, stored or fetched. Backend authorization remains mandatory regardless of future UI role checks.

F0 calls only the existing **GET `/api/health`**, and only on the About page's explicit button click. A successful check requires `status: "ok"`, `service: "gridwatchgh-backend"`, and `database: "connected"`. It is a service readiness check, never a statement about actual electricity availability. No production write is performed.

## Verification commands

```bash
node --test
node scripts/gridwatch-check.mjs
```

Equivalent scripts are `npm test` and `npm run check`. The tests mock API fetches, test environment selection, routing, safe rendering and contrast arithmetic, and use a temporary loopback server for static-preview checks. They do not call Render, connect to PostgreSQL, use real credentials or execute backend tests.

The consistency script checks JavaScript syntax, local module/asset existence, navigation destinations, duplicate HTML IDs, ARIA references, CSS variable references/braces, safe rendering sinks, final newlines and trailing whitespace. It is **not a full HTML/CSS validator or accessibility audit**.

### Recorded verification — 2026-12-20

- **Automated verification reported by the student:** all 31 frontend automated tests passed; static checks passed across 11 JavaScript modules; and `git diff --check` returned no whitespace errors. These results are student evidence and were not independently re-run by Codex.
- **Student manual verification:** Desktop Home and About pages rendered correctly; the About page was tested at 390 × 844; mobile navigation worked; keyboard navigation worked; visible keyboard focus indicators were observed; local frontend-to-backend communication succeeded; the health response confirmed database connectivity; a stopped backend produced a readable connection error; and recovery succeeded after the backend restarted.
- **Agent executed:** inspected the frontend and required sibling backend documents; confirmed branch name through Git HEAD; editor diagnostics returned “No errors found” after implementation.
- **Agent limitations:** the sandbox blocked Node startup and macOS developer tools were unavailable, so Codex did not independently execute the automated checks or `git diff --check`.
- **Still outstanding:** comprehensive accessibility auditing and live GitHub Pages deployment/verification, including deployed asset, routing, API/CORS and browser checks. No deployed success is claimed.
- **Student-supplied backend evidence only:** 92 automated tests passed; npm audit found zero vulnerabilities; PostgreSQL migrations and nine default safety tips succeeded; Render deployed commit `3a20ad1`; production health, database connectivity, CORS and administrator authentication were manually verified; external PostgreSQL access was disabled. Codex did not independently perform these checks. Older backend README/requirements deployment wording is stale relative to this evidence and was left unchanged.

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
10. On that deployed origin, use **Check connection** and inspect that the request targets `https://gridwatchgh-backend.onrender.com/api/health`. Confirm the response is readable by the browser under the existing exact-origin CORS policy and that no credentials are sent. The frontend origin is `https://mr-addo.github.io` (the repository path is not part of an origin). If the check fails, record Network/Console evidence; do not loosen backend CORS. Allow for a cold start and retry manually. Do not test authentication, moderation or write endpoints as part of F0.

## Phase F1 handoff

The proposed F1 next slice is accounts and profiles: registration/login, authenticated session lifecycle and logout, expiry/401 handling, protected navigation, own-profile read/edit, location and backup setup fields, real labelled forms, and contract-driven validation/error states. Confirm the course's detailed F1–F4 allocation with the student; only F0 was specified here. Before adding sessions, decide and document a token storage strategy and its browser security trade-offs. Role-based UI is presentation only; the backend must enforce permissions.

Use the existing `POST /auth/register`, `POST /auth/login` and `GET/PATCH /profiles/me` contract paths when that phase is authorized. Use dedicated local test accounts, add isolated coverage, and keep the remaining outage/community/advisory/administrative features for their later phases. No examination marks are claimed by F0.

See [REQUIREMENTS.md](./REQUIREMENTS.md), [AI_LOG.md](./AI_LOG.md) and [AGENTS.md](./AGENTS.md) for scope, accountability and contributor constraints.

## F0 file inventory

Modified: [README.md](./README.md), [.gitignore](./.gitignore).

Created (23 files):

- Entry/configuration: [index.html](./index.html), [package.json](./package.json), [.nojekyll](./.nojekyll).
- Documentation: [AGENTS.md](./AGENTS.md), [AI_LOG.md](./AI_LOG.md), [REQUIREMENTS.md](./REQUIREMENTS.md).
- CSS: [gridwatch-tokens.css](./assets/css/gridwatch-tokens.css), [gridwatch-base.css](./assets/css/gridwatch-base.css), [gridwatch-components.css](./assets/css/gridwatch-components.css), [gridwatch-layout.css](./assets/css/gridwatch-layout.css).
- JavaScript: [gridwatch-config.js](./assets/js/gridwatch-config.js), [gridwatch-api.js](./assets/js/gridwatch-api.js), [gridwatch-router.js](./assets/js/gridwatch-router.js), [gridwatch-ui.js](./assets/js/gridwatch-ui.js), [gridwatch-views.js](./assets/js/gridwatch-views.js), [gridwatch-app.js](./assets/js/gridwatch-app.js).
- Images: [gridwatch-mark.svg](./assets/images/gridwatch-mark.svg), [gridwatch-neighbourhood.svg](./assets/images/gridwatch-neighbourhood.svg).
- Tooling: [gridwatch-check.mjs](./scripts/gridwatch-check.mjs), [gridwatch-serve.mjs](./scripts/gridwatch-serve.mjs).
- Tests: [gridwatch-api.test.js](./tests/gridwatch-api.test.js), [gridwatch-foundation.test.js](./tests/gridwatch-foundation.test.js), [gridwatch-preview.test.js](./tests/gridwatch-preview.test.js).

Recommended commit message after student verification: `feat(frontend): establish F0 foundation and visual design system`.
