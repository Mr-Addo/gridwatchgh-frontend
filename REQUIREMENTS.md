# GridWatch GH frontend requirements

Level 300 Computer Science Web Technologies examination project. This is frontend tracking, not a replacement for the authoritative sibling [API contract](../gridwatchgh-backend/API_CONTRACT.md) or [backend examination requirements](../gridwatchgh-backend/REQUIREMENTS.md). No examination marks or end-to-end feature completion are claimed.

## F0 implementation and verification

“Implemented” records source changes. Verification status distinguishes automated checks from student-performed manual checks; it does not claim comprehensive accessibility auditing or live deployment.

| ID | Requirement | Implementation | Verification status |
| --- | --- | --- | --- |
| F0-01 | Responsive semantic application shell | Header, main, footer, mobile navigation, index entry point | Implemented; desktop Home/About and mobile About manually verified at 390 × 844 |
| F0-02 | Consistent navy/amber/slate visual identity | Tokens, system type, spacing and original local SVG assets | Implemented; desktop rendering manually verified; comprehensive visual/accessibility audit pending |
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
- [ ] ADM-01–ADM-08: authorized moderation, official advisories and real metrics.
- [ ] TECH-05: full HTML/CSS/vanilla JS frontend integration across all examination phases; F0–F3 slices implemented, with later administration still pending.
- [ ] TECH-08: GitHub Pages deployment and browser evidence.
- [ ] End-to-end accessibility, integration and examination acceptance.

The student supplied evidence for the deployed backend (92 tests, zero audit vulnerabilities, migrations/nine seeded tips, Render commit `3a20ad1`, health/database/CORS/admin checks and restricted external database access). This has not been independently verified by Codex and does not satisfy frontend acceptance.

## Acceptance checklist

- [x] Agent executes focused frontend automated tests and consistency checks, records the results; student review remains required.
- [x] Student completes the recorded F1 registration, authentication, profile, session, navigation and desktop/mobile rendering checks; the completed subset and limitations are recorded below.
- [ ] Student completes comprehensive viewport, screen-reader, zoom and reduced-motion auditing.
- [x] Student records targeted F2 verification for submission, feed/filter behavior, confirmations, My Area, guest/protected routing and Safari mobile rendering at 390 × 844.
- [x] Student records targeted F3 verification for public tips, filters, timestamps/official indicators, guest sign-in prompts, bookmark persistence, Saved tips protection and desktop/mobile rendering.
- [ ] Student verifies F3 multi-page pagination, duplicate/missing/expired and other browser/API edge outcomes, comprehensive accessibility/standards behavior and deployed GitHub Pages integration.
- [ ] Student verifies remaining edge cases, including the known confirmation-button reappearance after refresh, beyond the documented duplicate-response behavior.
- [ ] Student verifies safe request cancellation.
- [ ] Student deploys and verifies GitHub Pages assets, hash refresh and Render CORS.
- [ ] Student reviews AI-generated code and writes their own examination reflection.
