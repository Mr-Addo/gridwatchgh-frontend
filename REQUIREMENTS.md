# GridWatch GH frontend requirements

Level 300 Computer Science Web Technologies examination project. This is frontend tracking, not a replacement for the authoritative sibling [API contract](../gridwatchgh-backend/API_CONTRACT.md) or [backend examination requirements](../gridwatchgh-backend/REQUIREMENTS.md). No examination marks or end-to-end feature completion are claimed.

## F0 implementation and verification

“Implemented” records source changes. Verification status distinguishes automated checks from student-performed manual checks; the final production evidence is recorded in the dated submission section and does not claim comprehensive accessibility auditing or unrestricted production readiness.

| ID | Requirement | Implementation | Verification status |
| --- | --- | --- | --- |
| F0-01 | Responsive semantic application shell | Header, main, footer, mobile navigation, index entry point | Implemented; desktop Home/About and mobile About manually verified at 390 × 844 |
| F0-02 | Consistent branded visual identity | F5 tokens use royal indigo/deep navy/golden yellow plus semantic status colors, system type, spacing and original local SVG assets | Implemented; automated contrast pairs pass; comprehensive visual/accessibility audit pending |
| F0-03 | Reusable CSS foundations | Typography, navigation, cards, buttons, forms, statuses, tables, alerts, loading, empty states and grids | Implemented; reused by F1 forms and profile states |
| F0-04 | Modular vanilla ES module architecture | Configuration, API, router, UI, views and initialization modules | Implemented; F1 adds authentication and F2 adds outage helpers while preserving separation |
| F0-05 | Local and deployed API selection | Loopback → localhost API; GitHub Pages → Render API | Local path manually verified; live GitHub Pages path/deployment pending |
| F0-06 | Honest public landing and working navigation | Home, About, unknown-route recovery; future features labelled | Implemented; desktop Home/About and keyboard/navigation behavior manually verified |
| F0-07 | Centralized JSON transport and bearer support | Data/error envelopes, encoded query values, per-request token | Implemented; F1 uses per-request bearer tokens through the same client |
| F0-08 | Failure handling and safe rendering | Network/timeout/cancel/invalid responses, HTTP 204, text-only DOM helpers | Implemented; covered by the 31 passing frontend automated tests; live timeout/cancellation checks not claimed |
| F0-09 | Accessibility foundations | Landmarks, skip link, focus, menu state/Escape, live status, reduced motion | Foundation behavior manually checked for keyboard navigation and visible focus; comprehensive accessibility audit pending |
| F0-10 | Documentation and accountability | Contributor guidance, README, requirements, AI log | Updated with automated and student manual evidence |
| F0-11 | No-build GitHub Pages compatibility | Relative assets/imports, hash routes, plain-static marker | Static checks passed; live GitHub Pages deployment and browser verification pending |
| F0-12 | Lightweight isolated automation | Node built-in tests and consistency script, no dependencies | Preserved; F1 focused suite passes 37 tests and static checks pass across 13 modules |
| F0-13 | API integration smoke action | Explicit read-only GET health with readiness validation | Local success, backend database connectivity, readable failure, and recovery manually verified; production check pending |

No credentials, hardcoded JWTs, administrator passwords, databases, backend files, backend CORS configuration or backend endpoints were added/changed. The backend remains responsible for authorization and server-owned fields.

## F1 authentication and profile implementation

| ID | Requirement | Implementation | Verification status |
| --- | --- | --- | --- |
| F1-01 | Registration | Responsive labelled form sends only `fullName`, `email`, `password`, and non-empty optional location/setup fields to `POST /api/auth/register`; confirm password stays client-side | Implemented; automated checks passed and local registration was manually verified; comprehensive accessibility and live GitHub Pages verification pending |
| F1-02 | Login | Email/password form with accessible visibility toggle sends the contract payload to `POST /api/auth/login` for user or admin accounts | Implemented; automated checks passed and successful/incorrect-password login were manually verified; comprehensive accessibility and live GitHub Pages verification pending |
| F1-03 | Session lifecycle | Dedicated auth store establishes state, persists only JWT in tab-scoped `sessionStorage`, restores via `GET /api/profiles/me`, logs out and clears 401 sessions | Implemented; automated checks and refresh, logout, re-login and expiration handling were manually verified |
| F1-04 | Protected navigation | Hash routes include Register, Login and Profile; Profile redirects unauthenticated users with an explanation; navigation reflects auth state | Implemented; automated checks and protected/authenticated/unauthenticated navigation were manually verified; comprehensive accessibility and live GitHub Pages verification pending |
| F1-05 | Own profile | Profile retrieves and patches only `fullName`, `city`, `neighborhood`, and `preferredBackupPowerSetup`; email, role, identifiers and timestamps are display-only | Implemented; automated checks and profile retrieval, editing and persistence were manually verified |
| F1-06 | Safe and accessible rendering | Untrusted profile/error strings use text nodes/textContent; forms expose labels, descriptions, invalid state, loading, success, cancel and empty-profile feedback | Implemented; source/static checks passed and desktop/mobile rendering was manually verified; comprehensive accessibility audit pending |
| F1-07 | Security trade-off documentation | Documents sessionStorage's tab scope and JavaScript/XSS trade-off; no token/password rendering or logging; frontend role UI is not authorization | Implemented; documented in README and AI log |
| F1-08 | F1 tests and checks | Mocked API/state/validation/error coverage added without dependencies | Student reports all 38 frontend automated tests passed with zero failed, skipped or cancelled; static checks passed across 13 JavaScript modules; `git diff --check` passed |

## F2 power reporting, community confirmations and area summaries

| ID | Requirement | Implementation | Verification status |
| --- | --- | --- | --- |
| F2-01 | Public power updates feed | `GET /api/outages` renders location, canonical status, reporter, server timestamp, notes, duration, confirmation count and verification status using text-only DOM helpers | Implemented; student verified the displayed feed fields and pending verification; automated/static checks also passed |
| F2-02 | Feed filters and pagination | City, neighbourhood, status and recency controls map to contracted query parameters; server pagination controls and reset are implemented | Implemented; student verified matching/non-matching filters and empty results; automated/static checks also passed |
| F2-03 | Protected report submission | `POST /api/outages` sends only city, neighbourhood, status, optional non-negative duration and optional notes; client validation accepts zero and requires duration or notes | Implemented; student verified profile-location prefilling and successful submission; payload/zero-duration/notes-only automated coverage passed |
| F2-04 | Community confirmations | Authenticated same-area, recent, non-self reports expose confirmation actions; backend remains authoritative; server confirmation totals replace the displayed count; duplicate `409` is readable | Implemented; student verified self-confirmation unavailability, eligible 0→1 confirmation, refresh persistence and duplicate rejection with count remaining 1; administrator verification remained pending |
| F2-05 | Protected My Area summary | `GET /api/outages/summary` renders server-returned 24-hour area, latest status/timestamp, counts and recent reports; incomplete/empty states do not invent data | Implemented; student verified correct 24-hour counts and latest reported status; automated/static checks passed |
| F2-06 | Routing, navigation and responsive actions | Added public Updates plus protected Report and My Area routes, compatibility aliases, navigation and Home actions while preserving F0/F1 routes | Implemented; student verified guest feed access, sign-in requirement, protected redirects and Safari mobile visuals for all three F2 pages at 390 × 844 |
| F2-07 | Loading, errors, stale requests and safe rendering | Uses abortable requests, request sequencing, duplicate-submit guards, expired-session redirects, text-only untrusted rendering and explicit empty/error states | Implemented; automated/static checks passed; comprehensive accessibility and untested edge cases remain outstanding |
| F2-08 | F2 tests and documentation | Added focused outage tests and updated README, requirements and AI accountability records | Implemented; student reports full Node suite **42 passed, 0 failed/skipped/cancelled**, static checks passed across **15 JavaScript modules**, and unstaged `git diff --check` passed |

## F3 safety tips and bookmarks

| ID | Requirement | Implementation | Verification status |
| --- | --- | --- | --- |
| F3-01 | Public safety tips page | Public `#/tips` view calls `GET /api/tips` and renders server-returned title, content, category, publication timestamp and `isOfficial` indicator with text-only DOM helpers | Implemented; student locally verified 10 published tips, timestamps and official/general indicators; comprehensive standards and deployed checks remain pending |
| F3-02 | Tip filters and pagination | Category and search controls map to contracted query parameters; server page/limit metadata drives pagination; reset returns to page 1 | Implemented; student locally verified Safety = 2, generator search = 2, nonmatching = 0 and reset; multi-page pagination remains unverified |
| F3-03 | Authenticated bookmark methods | Auth store integrates `GET /api/tips/bookmarks`, `POST /api/tips/:id/bookmark` and `DELETE /api/tips/:id/bookmark` with bearer propagation and positive-ID validation | Implemented; automated endpoint/error coverage and student local save/remove flows passed; other browser/API edge responses remain unverified |
| F3-04 | Persistent bookmark state | Public tip cards refresh bookmark IDs from the server; signed-in controls save/remove tips; Saved tips uses the paginated server response | Implemented; student verified Ama’s saved timestamps, removal in both views and restoration after re-login; broader persistence/API edge cases remain unverified |
| F3-05 | Protected Saved tips page | Protected `#/saved` route redirects guests to Login and renders paginated saved published tips with remove controls | Implemented; student verified logged-out redirect, required message, hidden protected navigation and no bookmark exposure; multi-page and deployed checks remain pending |
| F3-06 | Bookmark outcomes and feedback | Duplicate `409`, missing `404`, expired `401`, success `201` and deletion `204` receive appropriate feedback; network/invalid/empty states remain explicit | Implemented; focused automated coverage passed and local guest/protected flows were verified; unverified browser/API edge responses remain pending |
| F3-07 | Routing, navigation, content and accessibility | Extended hash routes, navigation, Home/About copy, responsive card layout, keyboard/focus labels and safe text rendering without changing F0–F2 route behavior | Implemented; student verified desktop and Safari 390 × 844 layouts and public guest access; comprehensive accessibility and standards audits remain outstanding |
| F3-08 | F3 tests and documentation | Added `gridwatch-tips.js` and `gridwatch-tips.test.js`; updated README, requirements and AI log with separate agent/student evidence | Implemented; student reports **48 tests passed**, static checks passed across **17 JavaScript modules**, and tracked `git diff --check` passed |

F3 student-noted F5 polish items: raw category enum labels remain visible, and the mobile title/badge arrangement is cramped.

### Student-supplied Phase F4 verification — 2026-12-21

This verification was performed by the student against the local backend and is separate from the agent-run evidence in [AI_LOG.md](./AI_LOG.md). Codex did not independently re-run the browser/backend flow.

- **Automated:** `node --test` reported **53 passed**, with **0 failed, skipped or cancelled**. `node scripts/gridwatch-check.mjs` passed across **19 JavaScript modules**. `git diff --check` passed.
- **Authentication/navigation:** the administrator profile role displayed correctly; all three administrator pages were accessible to an administrator, denied to a community user and redirected unauthenticated guests to Login.
- **Dashboard:** server-derived values initially showed 1 report, 4 registered users, 1 active outage area (Accra, East Legon) and a fixed 24-hour window; after removal they showed 0 reports, 4 registered users and 0 active outage areas.
- **Moderation:** verification preserved the community confirmation count at 1 and appeared in the public feed. Removal required confirmation, was soft, excluded the report publicly and produced two historical removed reports with verification/removal details.
- **Advisories:** official tips were editable, general educational tips were read-only, and a new unpublished official advisory was created. Title/category/content editing preserved `createdAt` and changed `updatedAt`; publication enabled public search and bookmarking; unpublication removed it from public search and Saved Tips; the test advisory was left unpublished.
- **Responsive:** desktop and Safari mobile at **390 × 844** were inspected across administrator navigation, dashboard, moderation filters/history and advisory creation/filter/edit forms. Two removed reports were returned on mobile after resetting and applying filters, with no blocking layout issue observed.

Non-blocking F5 polish items are crowded desktop administrator navigation and wrapping brand, the long expanded mobile administrator menu, raw category enum and inconsistent free-text labels, cramped mobile advisory title/badge layout, dropdown sizing/spacing, lowercase server-returned area presentation, and a planned ECG-inspired palette that will preserve GridWatch branding, accessibility and existing functionality. Previously recorded F2/F3 polish items remain unchanged.

Outstanding checks are comprehensive accessibility/standards auditing, multi-page pagination, untested live API error paths and deployed GitHub Pages verification. The earlier agent sandbox limitation remains distinct from the successful student-run test suite: the agent's preview test was blocked by `listen EPERM`, and exact Node commands encountered denied macOS OpenSSL configuration access.

## F4 administration

| ID | Requirement | Implementation | Verification status |
| --- | --- | --- | --- |
| ADM-01 | Admin-only navigation and protected routes | Added admin-only navigation and `#/admin`, `#/admin/outages` and `#/admin/tips`; guest/community hashes redirect before rendering using the authenticated profile's server-returned `role`; backend remains authoritative | Implemented; student verified administrator access, community denial and guest redirects for all three routes; comprehensive accessibility and failure-path checks remain pending |
| ADM-02 | Report moderation and verification | Added `GET /api/admin/outages` and `PATCH /api/admin/outages/:id/verify`, with contract filters, pagination, report details, timestamps, confirmation counts, separate verification state, duplicate-action prevention and authoritative refresh | Implemented; student verified pending-report verification, unchanged community count of 1 and public-feed administrator verification; broader API edge checks remain pending |
| ADM-03 | Safe report removal and history | Added explicit confirmation before `DELETE /api/admin/outages/:id`, `204` validation, disabled repeated/invalid actions, removal state and opt-in `includeRemoved` history | Implemented; student verified the confirmation prompt, soft removal, public-feed exclusion and two-report removed history with verification/removal details; broader conflict checks remain pending |
| ADM-04 | Official advisory creation | Added `GET/POST /api/admin/tips`; creation validates backend limits and sends only `title`, `content`, `category` and `isPublished`, defaulting new advisories to unpublished while the server assigns official status | Implemented; student verified creation of a new unpublished official advisory and backend-aligned editing fields; live error-path checks remain pending |
| ADM-05 | Advisory editing and publication | Added category/search/publication filters, pagination, official-tip editing and publish/unpublish control; non-official tips are read-only and server-owned identifiers/timestamps/status/audit fields are not submitted | Implemented; student verified official editing, general-tip read-only behavior, publication/search, bookmark, unpublication and Saved Tips exclusion; multi-page pagination remains pending |
| ADM-06 | Server-derived dashboard metrics | Added `GET /api/admin/metrics` dashboard showing returned `totalReports`, `registeredUsers`, `activeOutageAreaCount`, `activeOutageAreas` and fixed `windowHours: 24`; no client-side metric recalculation | Implemented; student verified initial 1/4/1 metrics with Accra, East Legon and fixed 24 hours, then 0/4/0 after removal; no client-side recalculation is claimed |
| ADM-07 | Authorization and failure handling | Admin methods reuse bearer auth; `401` clears session and redirects to Login, `403` renders safe permission feedback, network/invalid/empty/loading states are explicit and stale list responses are ignored | Implemented; student verified role-based route outcomes; live forced `401`/`403`, network and stale-response browser checks remain pending |
| ADM-08 | F4 tests and documentation | Added [gridwatch-admin.js](./assets/js/gridwatch-admin.js), [gridwatch-admin.test.js](./tests/gridwatch-admin.test.js), admin templates/styles/routes and updated project records | Implemented; student reports **53 tests passed**, static checks across **19 JavaScript modules**, and `git diff --check` passed; responsive inspection found no blocking issue, while comprehensive audits remain pending |

## F5 styling, accessibility and final polish

| ID | Requirement | Implementation | Verification status |
| --- | --- | --- | --- |
| F5-01 | Branded design tokens and contrast | Replaced the prior palette with royal indigo `#303087`, deep navy `#1E1B4B`, golden yellow `#FACC15`, off-white `#F8FAFC`, slate grey `#475569`, and semantic success/danger/warning tokens; updated the independent lightning mark | **Passed locally**: I verified the navy/golden-yellow identity. Automated contrast checks pass; comprehensive assistive-technology review remains pending |
| F5-02 | Navigation grouping and protection | Grouped Explore, Community and Administration navigation; prevented wordmark wrapping; collapsed navigation before crowded widths; preserved hash routes, active links, authentication guards and role-based presentation | **Passed locally**: I verified grouped navigation, keyboard focus, dropdown interaction, 390 × 844 mobile behavior and all three administrator routes under administrator, community-user and logged-out sessions |
| F5-03 | Responsive component polish | Improved card title/badge wrapping, dashboard metric spacing, control sizing, status-message spacing, advisory layouts, action stacking and narrow-width reflow for approximately 320–1440 CSS px | **Passed locally for the inspected views**: I verified the desktop 2 × 2 feature grid, mobile single-column layout, Safari select sizing and 390 × 844 layouts; broader browser and zoom testing remains pending |
| F5-04 | Category and area presentation | Added readable labels for supported categories and a generic safe fallback for other backend-valid category strings; added common administrator suggestions without restricting custom values; presentation changes do not alter stored data or area matching | **Passed locally**: I verified advisory category filtering, area summary values and the reported Accra/East Legon flow; broader payload and matching checks remain pending |
| F5-05 | Accessibility and usability polish | Preserved semantic landmarks, heading focus, labels, live status text, visible focus, touch-sized controls and reduced-motion behavior; status meaning remains textual as well as visual | **Passed for observed basics**: I verified visible keyboard focus, basic keyboard navigation, dropdown interaction and responsive reflow. This is not comprehensive WCAG or screen-reader compliance evidence |
| F5-06 | Authoritative feedback boundaries | Retained server-authoritative duplicate confirmation handling and readable `409` feedback without inventing persistent per-user state from counts; documented the refresh limitation | **Passed locally**: I verified self-confirmation prevention, duplicate confirmation handling and persistent community confirmation. The confirmation action may reappear after refresh because user-scoped state is not exposed |
| F5-07 | Tests, documentation and scope | Added focused category-label coverage and updated README, requirements and AI log with design decisions, actual agent results, limitations and student checklist | **Passed**: all 54 frontend tests passed after the approved loopback rerun, and static checks passed across 19 JavaScript modules |
| F5-08 | Final visual/content refinement | Updated stale public copy, changed the homepage feature section to a balanced desktop 2 × 2 grid with responsive stacking, and standardized native select sizing without changing behavior | **Passed locally**: I verified the updated Home, About and Profile content, balanced feature layout and Safari-native select sizing |

### Final local and production evidence — 21 December 2026

I personally completed the final local and production verification for the frontend. These results update the current F5 status while preserving the historical implementation records above.

- **Deployment:** GitHub Pages was configured to deploy from `main` and the repository root with HTTPS enforced. The initial build and deployment workflow succeeded. The live frontend is [https://mr-addo.github.io/gridwatchgh-frontend/](https://mr-addo.github.io/gridwatchgh-frontend/) and the live backend API is [https://gridwatchgh-backend.onrender.com/api](https://gridwatchgh-backend.onrender.com/api).
- **Production connectivity:** the About connection check succeeded; Render health returned HTTP `200`, `status: ok` and `database: connected`; the permitted GitHub Pages origin returned HTTP `200` with the expected CORS header; and a disallowed origin returned HTTP `403`.
- **Production manual flows:** I verified registration, login, profile persistence, protected routes, outage reporting, public feed/filtering, confirmation and duplicate prevention, area summaries, safety-tip filtering/search, bookmarks and account isolation. I also verified administrator authentication, dashboard metrics, report verification/removal/history, advisory creation/editing/publication/unpublication and final desktop/mobile browser behavior.
- **Production dataset:** 3 registered users, 0 public outage reports, 0 active outage areas, 9 published safety tips, 10 total administrator tips/advisories, 1 unpublished advisory, 1 removed demonstration report retained in history, Resident One with 0 bookmarks and Resident Two with 1 bookmark. The demonstration report used a fictional area and was labelled as simulated academic testing.
- **Terminal evidence:** frontend commit `617fd13`, backend commit `3a20ad1`, frontend tests **54/54 passed**, backend tests **92/92 passed**, backend `npm audit` reported **0 vulnerabilities**, frontend static checks passed across **19 JavaScript modules**, and both repositories passed Git whitespace checks before documentation branches were created.

The production evidence supports marking deployed functionality as verified. It does not claim full WCAG compliance, comprehensive screen-reader/accessibility testing, exhaustive browser compatibility or unrestricted production readiness. Remaining limitations include confirmation-button reappearance after refresh, broader browser and zoom/reflow testing, unverified API edge cases, pagination testing and hosting/platform constraints.

## Conflicts and open questions found before implementation

- Backend guidance requires CommonJS; this frontend explicitly requires ES modules. Apply each rule in its own repository.
- Backend README/requirements retain older deployment-pending language. The supplied student deployment evidence is recorded separately; backend documents are not edited.
- Detailed F1–F4 frontend acceptance criteria were not supplied; this F1 implementation follows the user-provided F1 brief and authoritative backend contract.
- No existing frontend application or additional frontend instructions were present. The initial repository contained only README and `.gitignore`.
- Git tooling and sandboxed Node execution are environment limitations, not evidence of application failure or success. See the AI log.

## Deferred frontend examination requirements

- [x] ACC-01–ACC-05: registration, login and location/backup/profile editing implemented in F1; live integration and student acceptance remain pending.
- [x] OUT-01–OUT-06: report submission, canonical status/duration/notes/timestamps, public feed filters and pagination integrated on the frontend; student verification recorded for the listed F2 flows.
- [x] COM-01 and COM-05: same-area confirmations and profile-scoped 24-hour area summary integrated on the frontend; student verification recorded for the listed F2 flows.
- [x] COM-02–COM-04: published safety guides, category/search filtering and authenticated bookmarks integrated in F3; targeted local student verification is recorded, while broader browser/API acceptance remains pending.
- [x] ADM-01–ADM-08: authorized moderation, official advisories and real metrics integrated on the frontend; targeted student local-backend verification is recorded below.
- [x] F5-01–F5-08: styling, navigation, responsive presentation, category labels, accessibility foundations, authoritative feedback boundaries and documentation verified locally and supported by the final production checks on 21 December 2026; comprehensive browser/standards acceptance remains pending.
- [x] TECH-05: full HTML/CSS/vanilla JS frontend integration across F0–F5 slices; comprehensive accessibility and end-to-end acceptance remain pending.
- [x] TECH-08: GitHub Pages deployment and browser evidence verified on the deployed frontend, including refreshes and relative assets at desktop and 390 × 844 mobile viewport.
- [ ] End-to-end accessibility, integration and examination acceptance.

Earlier backend evidence was supplied separately. The final local and production frontend verification is recorded above; Codex did not independently reproduce the student's production browser or deployment checks.

## Acceptance checklist

- [x] Agent executes focused frontend automated tests and consistency checks, records the results; student review remains required.
- [x] Student completes the recorded F1 registration, authentication, profile, session, navigation and desktop/mobile rendering checks; the completed subset and limitations are recorded below.
- [ ] Student completes comprehensive viewport, screen-reader, zoom and reduced-motion auditing.
- [x] Student records targeted F2 verification for submission, feed/filter behavior, confirmations, My Area, guest/protected routing and Safari mobile rendering at 390 × 844.
- [x] Student records targeted F3 verification for public tips, filters, timestamps/official indicators, guest sign-in prompts, bookmark persistence, Saved tips protection and desktop/mobile rendering.
- [x] Student verifies F4 guest/community/admin route guards, dashboard metrics, moderation filters/actions/history, advisory creation/editing/publication and responsive layouts against the local backend; the supplied evidence is recorded below.
- [ ] Student completes comprehensive F4 accessibility/standards checks, multi-page pagination and live API error-path checks (`401`/`403`/`409`, network and stale responses).
- [x] Student completes the documented F5 local and production checks for the implemented feature flows, grouped navigation, visible focus, 390 × 844 responsive behavior, category presentation and duplicate-confirmation limitation; comprehensive screen-reader, zoom/reflow and broader viewport checks remain outstanding.
- [ ] I verify F3 multi-page pagination, duplicate/missing/expired and other browser/API edge outcomes, and comprehensive accessibility/standards behavior. GitHub Pages integration is verified in the final production record above.
- [ ] Student verifies remaining edge cases, including the known confirmation-button reappearance after refresh, beyond the documented duplicate-response behavior.
- [ ] Student verifies safe request cancellation.
- [x] Student deploys and verifies GitHub Pages assets, hash refresh and Render CORS; the allowed origin returned HTTP 200 and the disallowed origin returned HTTP 403.
- [x] Student reviews AI-generated code and records their own examination reflection in the final submission documentation.
