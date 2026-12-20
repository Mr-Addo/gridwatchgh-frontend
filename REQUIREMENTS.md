# GridWatch GH frontend requirements

Level 300 Computer Science Web Technologies examination project. This is frontend tracking, not a replacement for the authoritative sibling [API contract](../gridwatchgh-backend/API_CONTRACT.md) or [backend examination requirements](../gridwatchgh-backend/REQUIREMENTS.md). No examination marks or end-to-end feature completion are claimed.

## F0 implementation and verification

“Implemented” records source changes. Verification status distinguishes automated checks from student-performed manual checks; it does not claim comprehensive accessibility auditing or live deployment.

| ID | Requirement | Implementation | Verification status |
| --- | --- | --- | --- |
| F0-01 | Responsive semantic application shell | Header, main, footer, mobile navigation, index entry point | Implemented; desktop Home/About and mobile About manually verified at 390 × 844 |
| F0-02 | Consistent navy/amber/slate visual identity | Tokens, system type, spacing and original local SVG assets | Implemented; desktop rendering manually verified; comprehensive visual/accessibility audit pending |
| F0-03 | Reusable CSS foundations | Typography, navigation, cards, buttons, forms, statuses, tables, alerts, loading, empty states and grids | Implemented; actual form/table feature use deferred |
| F0-04 | Modular vanilla ES module architecture | Configuration, API, router, UI, views and initialization modules | Implemented; 31 frontend automated tests passed and static checks passed across 11 JavaScript modules |
| F0-05 | Local and deployed API selection | Loopback → localhost API; GitHub Pages → Render API | Local path manually verified; live GitHub Pages path/deployment pending |
| F0-06 | Honest public landing and working navigation | Home, About, unknown-route recovery; future features labelled | Implemented; desktop Home/About and keyboard/navigation behavior manually verified |
| F0-07 | Centralized JSON transport and bearer support | Data/error envelopes, encoded query values, per-request token, no stored session | Implemented; covered by the 31 passing frontend automated tests |
| F0-08 | Failure handling and safe rendering | Network/timeout/cancel/invalid responses, HTTP 204, text-only DOM helpers | Implemented; covered by the 31 passing frontend automated tests; live timeout/cancellation checks not claimed |
| F0-09 | Accessibility foundations | Landmarks, skip link, focus, menu state/Escape, live status, reduced motion | Foundation behavior manually checked for keyboard navigation and visible focus; comprehensive accessibility audit pending |
| F0-10 | Documentation and accountability | Contributor guidance, README, requirements, AI log | Updated with automated and student manual evidence |
| F0-11 | No-build GitHub Pages compatibility | Relative assets/imports, hash routes, plain-static marker | Static checks passed; live GitHub Pages deployment and browser verification pending |
| F0-12 | Lightweight isolated automation | Node built-in tests and consistency script, no dependencies | 31 frontend automated tests passed; static checks passed across 11 JavaScript modules |
| F0-13 | API integration smoke action | Explicit read-only GET health with readiness validation | Local success, backend database connectivity, readable failure, and recovery manually verified; production check pending |

No credentials, hardcoded JWTs, administrator passwords, databases, backend files, backend CORS configuration or endpoints were added/changed. F0 exposes no database write actions and no fake reports, counters or forms. The backend remains responsible for authorization and server-owned fields.

## Conflicts and open questions found before implementation

- Backend guidance requires CommonJS; this frontend explicitly requires ES modules. Apply each rule in its own repository.
- Backend README/requirements retain older deployment-pending language. The supplied student deployment evidence is recorded separately; backend documents are not edited.
- Detailed F1–F4 frontend acceptance criteria were not supplied. Treat the accounts/profile F1 handoff in the README as a proposed next slice, not an implemented or approved feature expansion.
- No existing frontend application or additional frontend instructions were present. The initial repository contained only README and `.gitignore`.
- Git tooling and sandboxed Node execution are environment limitations, not evidence of application failure or success. See the AI log.

## Deferred frontend examination requirements

- [ ] ACC-01–ACC-05: registration, login and location/backup/profile editing.
- [ ] OUT-01–OUT-06: reports, canonical status/duration/notes/timestamps and feed filters.
- [ ] COM-01–COM-05: same-area confirmations, safety guides, filtering, bookmarks and area summary.
- [ ] ADM-01–ADM-08: authorized moderation, official advisories and real metrics.
- [ ] TECH-05: full HTML/CSS/vanilla JS frontend integration; F0 foundation implemented only.
- [ ] TECH-08: GitHub Pages deployment and browser evidence.
- [ ] End-to-end accessibility, integration and examination acceptance.

The student supplied evidence for the deployed backend (92 tests, zero audit vulnerabilities, migrations/nine seeded tips, Render commit `3a20ad1`, health/database/CORS/admin checks and restricted external database access). This has not been independently verified by Codex and does not satisfy frontend acceptance.

## Acceptance checklist

- [x] Student executes frontend automated tests and consistency checks, records the results.
- [ ] Student completes every [manual verification step](./README.md#exact-student-manual-verification); the completed subset and limitations are recorded below.
- [ ] Student completes comprehensive viewport, screen-reader, zoom and reduced-motion auditing.
- [ ] Student verifies safe request cancellation.
- [ ] Student deploys and verifies GitHub Pages assets, hash refresh and Render CORS.
- [ ] Student reviews AI-generated code and writes their own examination reflection.
