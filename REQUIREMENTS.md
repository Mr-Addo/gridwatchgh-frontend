# GridWatch GH frontend requirements

Level 300 Computer Science Web Technologies examination project. This is frontend tracking, not a replacement for the authoritative sibling [API contract](../gridwatchgh-backend/API_CONTRACT.md) or [backend examination requirements](../gridwatchgh-backend/REQUIREMENTS.md). No examination marks or end-to-end feature completion are claimed.

## F0 implementation and verification

“Implemented” records source changes. Verification status distinguishes automated checks from student-performed manual checks; it does not claim comprehensive accessibility auditing or live deployment.

| ID | Requirement | Implementation | Verification status |
| --- | --- | --- | --- |
| F0-01 | Responsive semantic application shell | Header, main, footer, mobile navigation, index entry point | Implemented; desktop Home/About and mobile About manually verified at 390 × 844 |
| F0-02 | Consistent navy/amber/slate visual identity | Tokens, system type, spacing and original local SVG assets | Implemented; desktop rendering manually verified; comprehensive visual/accessibility audit pending |
| F0-03 | Reusable CSS foundations | Typography, navigation, cards, buttons, forms, statuses, tables, alerts, loading, empty states and grids | Implemented; reused by F1 forms and profile states |
| F0-04 | Modular vanilla ES module architecture | Configuration, API, router, UI, views and initialization modules | Implemented; F1 adds a dedicated authentication module |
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

## Conflicts and open questions found before implementation

- Backend guidance requires CommonJS; this frontend explicitly requires ES modules. Apply each rule in its own repository.
- Backend README/requirements retain older deployment-pending language. The supplied student deployment evidence is recorded separately; backend documents are not edited.
- Detailed F1–F4 frontend acceptance criteria were not supplied; this F1 implementation follows the user-provided F1 brief and authoritative backend contract.
- No existing frontend application or additional frontend instructions were present. The initial repository contained only README and `.gitignore`.
- Git tooling and sandboxed Node execution are environment limitations, not evidence of application failure or success. See the AI log.

## Deferred frontend examination requirements

- [x] ACC-01–ACC-05: registration, login and location/backup/profile editing implemented in F1; live integration and student acceptance remain pending.
- [ ] OUT-01–OUT-06: reports, canonical status/duration/notes/timestamps and feed filters.
- [ ] COM-01–COM-05: same-area confirmations, safety guides, filtering, bookmarks and area summary.
- [ ] ADM-01–ADM-08: authorized moderation, official advisories and real metrics.
- [ ] TECH-05: full HTML/CSS/vanilla JS frontend integration across all examination phases; F0 and F1 slices implemented.
- [ ] TECH-08: GitHub Pages deployment and browser evidence.
- [ ] End-to-end accessibility, integration and examination acceptance.

The student supplied evidence for the deployed backend (92 tests, zero audit vulnerabilities, migrations/nine seeded tips, Render commit `3a20ad1`, health/database/CORS/admin checks and restricted external database access). This has not been independently verified by Codex and does not satisfy frontend acceptance.

## Acceptance checklist

- [x] Agent executes focused frontend automated tests and consistency checks, records the results; student review remains required.
- [x] Student completes the recorded F1 registration, authentication, profile, session, navigation and desktop/mobile rendering checks; the completed subset and limitations are recorded below.
- [ ] Student completes comprehensive viewport, screen-reader, zoom and reduced-motion auditing.
- [ ] Student verifies safe request cancellation.
- [ ] Student deploys and verifies GitHub Pages assets, hash refresh and Render CORS.
- [ ] Student reviews AI-generated code and writes their own examination reflection.
