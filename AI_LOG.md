# GridWatch GH — AI accountability log

## 2026-12-20 — Phase F0 frontend foundation

### Request and role

The student requested F0 implementation using semantic HTML5, modern CSS3 and vanilla JavaScript ES modules, with no build framework or production writes. Codex acted as an implementation assistant. The student remains responsible for understanding, reviewing and manually verifying the work and for their own academic reflection.

### Evidence consulted before changes

- Initial frontend README/ignore files and local Git HEAD (branch `feature/f0-gridwatch-frontend`).
- Sibling backend `AGENTS.md`, `API_CONTRACT.md`, `REQUIREMENTS.md` and `README.md`; the full contract was read in sections.
- Backend development CORS defaults were inspected read-only to select the documented frontend port 5500. No backend files were edited and no backend commands, migrations or tests were run.
- Backend CommonJS guidance was scoped to the backend, and frontend ES modules followed the explicit user requirement. Older deployment documentation was distinguished from newer student evidence.

### AI contributions and decisions

- Created the responsive shell, Home/About/recovery templates, local SVG brand/illustration and navy/amber/slate CSS system.
- Added reusable component foundations, honest planned-feature copy, textual power labels, keyboard/focus/mobile-menu behavior and reduced-motion styles.
- Implemented isolated configuration, API, hash routing, text-only DOM, view behavior and initialization modules.
- Added an optional contracted GET health check with clear loading/result/failure states and cancellation when leaving its view. No initial API request or persistent session is created.
- Added JSON/error-envelope/204/timeout/cancellation handling, per-request bearer support, constrained API paths, and no automatic retries or redirected requests.
- Added Node built-in tests, a minimal loopback static server, a source consistency checker, plain-static hosting marker, documentation and coverage ignore entry. No dependencies were installed.
- Wrote the [manual verification checklist](./README.md#exact-student-manual-verification) and proposed F1 handoff without implementing F1 features.

### Agent-executed checks and limitations

- Inspected source and dependency boundaries and reviewed the route/asset paths, canonical statuses, API envelopes and safe text-rendering approach.
- VS Code diagnostics returned **“No errors found”** after the source changes. This is editor evidence, not a browser test or standards certification.
- `node --version` reported **v24.20.0**.
- Attempted `node --test` and `node scripts/gridwatch-check.mjs`. Both were blocked at Node startup by sandbox denial of `/System/Library/OpenSSL/openssl.cnf`. The requested elevated test run was declined. **No tests passed or failed at the application-test level because the suite did not execute.** The consistency script also did not execute.
- `npm --version` was denied by the sandbox. No npm installation/audit result is claimed for this frontend.
- `git status --short --branch` could not execute because macOS developer tools were not available. Branch metadata was read directly; working-tree cleanliness and `git diff --check` are unverified.
- No browser rendering, screen-reader, live local API, production API/CORS or GitHub Pages deployment verification was performed by Codex. All remain explicitly pending student verification.
- No commit, push, merge, branch switch, pull request or deployment was performed. All edits are inside the frontend repository.

### Student-performed Phase F0 verification

The student supplied the following verification results. They are recorded as student evidence and were not independently re-run by Codex:

- **Automated frontend checks:** all 31 frontend automated tests passed.
- **Static checks:** checks passed across all 11 JavaScript modules.
- **Repository check:** `git diff --check` returned no whitespace errors.
- **Browser and interaction checks:** Desktop Home and About pages rendered correctly; the About page was tested at 390 × 844; the mobile navigation menu worked; keyboard navigation worked; and visible keyboard focus indicators were observed.
- **Local integration checks:** frontend-to-backend communication succeeded; the backend health response confirmed database connectivity; stopping the local backend produced a readable connection error; and restarting it restored the connection successfully.

These results establish the reported F0 automated and targeted manual checks. They do not constitute a comprehensive accessibility audit or live GitHub Pages deployment verification.

### Student-supplied backend evidence (not independently executed by Codex)

- 92 automated tests passed; npm audit reported zero vulnerabilities.
- PostgreSQL migrations and nine default safety tips succeeded.
- Render deployment succeeded at commit `3a20ad1`.
- Production health, database connectivity, CORS and administrator authentication were manually verified.
- External PostgreSQL access was disabled in Render.

These facts are attributed to the student and do not constitute frontend verification, independent Codex verification, or awarded examination marks.

### Outstanding limitations

- Comprehensive accessibility auditing remains outstanding, including screen-reader, zoom/reflow, reduced-motion and broader viewport coverage.
- Live GitHub Pages deployment and deployed-origin asset, routing, API/CORS and browser verification remain outstanding.
- Safe request-cancellation behavior and any other manual checklist items not listed in the student evidence above remain unverified.
- The student should still inspect the generated architecture and security boundaries and write their own explanation/reflection.

## 2026-12-21 — Phase F1 authentication and user profile management

### Request and role

The student requested implementation of F1 on the frontend branch `feature/f1-gridwatch-auth`. Codex acted as an implementation assistant. The student remains responsible for reviewing the generated code, running or repeating verification in their own environment, testing with dedicated non-production accounts, and writing their own academic reflection.

### Evidence consulted before changes

- Frontend [AGENTS.md](./AGENTS.md), [REQUIREMENTS.md](./REQUIREMENTS.md), [README.md](./README.md), [AI_LOG.md](./AI_LOG.md), existing HTML/CSS/JavaScript modules and tests.
- Backend [AGENTS.md](../gridwatchgh-backend/AGENTS.md), [API_CONTRACT.md](../gridwatchgh-backend/API_CONTRACT.md), authentication/profile controllers, services, validators, routes and auth middleware, read-only.
- The backend contract was treated as authoritative. No backend source, database, deployment setting, CORS policy or production data was modified.

### AI contributions and decisions

- Added [gridwatch-auth.js](./assets/js/gridwatch-auth.js) as the dedicated session/state module. It validates form values, sends no confirm password or server-owned fields, establishes authenticated state, persists only the JWT in `sessionStorage`, restores through `GET /api/profiles/me`, clears 401 sessions, preserves sessions on network/5xx failures, and updates profile state after PATCH.
- Extended the existing hash router and navigation for Home, About, Register, Login, Profile and Logout. The profile route redirects unauthenticated visitors to Login with a readable explanation. Role display is derived from server-returned profile data; no decoded JWT role is used for authorization.
- Added registration, login and profile templates with responsive styling, labelled controls, client-side contract-length validation, accessible password visibility control, duplicate-submit protection, loading/error/success states, cancellation and incomplete-profile feedback.
- Integrated only the contracted F1 endpoints: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/profiles/me` and `PATCH /api/profiles/me`. The existing centralized API client remains the only transport abstraction and supplies bearer headers per protected request.
- Added mocked [gridwatch-auth.test.js](./tests/gridwatch-auth.test.js) coverage for request payload filtering, validation, session restoration, logout, 401 cleanup, network/server retention and safe profile rendering. Updated route/static checks for the new destinations.
- Documented the `sessionStorage` trade-off: it scopes persistence to a browser tab, but remains JavaScript-readable and therefore requires strong XSS protection. Tokens, passwords, credentials and untrusted profile values are not logged or inserted as HTML.

### Agent-executed checks and limitations

- `env OPENSSL_CONF=/dev/null node scripts/gridwatch-check.mjs` passed: **13 JavaScript modules**, relative assets/imports, routes, unique IDs, ARIA references, CSS tokens/braces, safe-rendering sinks, whitespace and focus/reduced-motion checks.
- `env OPENSSL_CONF=/dev/null node --test tests/gridwatch-api.test.js tests/gridwatch-auth.test.js tests/gridwatch-foundation.test.js` passed: **37 tests**.
- A full `env OPENSSL_CONF=/dev/null node --test` ran the 37 passing tests, but the static-preview test could not bind its temporary loopback server in the managed sandbox (`listen EPERM: operation not permitted 127.0.0.1`). The full suite is therefore not recorded as passing.
- `git diff --check` was not executed because Git developer tooling is unavailable in this environment. Browser rendering, real backend authentication, responsive layout, screen-reader, production API/CORS and GitHub Pages deployment verification remain pending.
- No account creation, backend test, migration, production write, commit, push, merge or deployment was performed.

### Student verification required

- Use a dedicated local test account to verify registration, duplicate email, invalid fields, regular/admin login, rate limiting, refresh restoration, profile update/cancel, logout and expired-token handling.
- Inspect browser Network/Console to confirm exact endpoints and payloads, bearer headers only on protected requests, no credentials in URLs, no token/password rendering, and correct GitHub Pages subdirectory asset paths.
- Complete the responsive, keyboard, focus, zoom/reflow, reduced-motion and screen-reader checks listed in the README. Record the student-performed results separately from these agent results.

## 2026-12-21 — Student-supplied Phase F1 verification update

The student independently supplied the following results. They are recorded as student evidence and were not independently re-run by Codex.

### Automated verification

- All **38 frontend automated tests passed**.
- **Zero** tests failed, were skipped or were cancelled.
- Static checks passed across **13 JavaScript modules**.
- `git diff --check` returned no whitespace errors.

### Student-performed manual verification

- Registered a new local test account; automatic authentication redirected to the profile; the default role was Community Member.
- Logged out and logged back in successfully.
- Retrieved and edited the profile, including full name and backup power preference; changes persisted after refresh and re-login.
- Confirmed session restoration after browser refresh, session-expiration handling and redirection to login.
- Confirmed protected profile-route enforcement, incorrect-password rejection with readable feedback, and correct authenticated/unauthenticated navigation.
- Verified desktop registration, login and profile rendering.
- Verified mobile registration, login and profile layouts at **390 × 844** in Safari Responsive Design Mode, including authenticated mobile navigation.

### Remaining limitations

- Comprehensive accessibility auditing remains outstanding, including screen-reader, zoom/reflow, reduced-motion and broader viewport coverage.
- Live GitHub Pages deployment and deployed-origin asset, routing, API/CORS and browser verification remain outstanding.
- No credentials or tokens are recorded here. No F2 or later phase was implemented.
