# GridWatch GH frontend guidance

## Scope and stack

- This is the Level 300 Web Technologies examination frontend. Current scope: F0 foundation only.
- Use semantic HTML5, CSS3, and vanilla JavaScript ES modules. No build step, frameworks, TypeScript, or runtime dependencies.
- Keep assets relative and routes hash-based so the repository works under `/gridwatchgh-frontend/` on GitHub Pages.
- Prefix project-specific source, asset, and test filenames with `gridwatch`. Conventional entry/documentation filenames are exceptions.
- Keep changes inside this frontend repository. Read the sibling backend's `AGENTS.md`, `API_CONTRACT.md`, `REQUIREMENTS.md`, and `README.md` before API work. The API contract is authoritative; the backend's CommonJS convention does not apply here.

## Architecture and security

- Keep configuration, API transport, routing, DOM utilities, and view behavior separate in `assets/js/`.
- Use the centralized API client; use only contracted endpoints. F0 exposes only an opt-in `GET /health` check.
- Render server/user content using `textContent` or text nodes. Never use HTML parsing sinks for untrusted content.
- Never include database credentials, signing secrets, passwords, or fixed JWTs. Tokens may be supplied per request in later phases; F0 stores no session.
- Authorization belongs to the backend. UI visibility and role checks are not security enforcement.
- No production database writes, backend changes, or CORS changes as part of frontend foundation work.
- Do not fabricate statistics, reports, user accounts, test evidence, or examination marks.

## Accessibility and design

- Preserve landmarks, heading order, labelled controls, keyboard access, visible focus, and route-change focus management.
- Status must have text as well as color. Honor reduced motion; keep mobile navigation usable without a focus trap.
- Reuse the design tokens and component classes. Amber buttons use navy text; do not use amber as small text on white.
- Static trusted markup belongs in HTML templates; dynamic data belongs in DOM utility calls.

## Verification and accountability

- Run `node --test` (or `npm test`) and `node scripts/gridwatch-check.mjs` after changes.
- Keep tests isolated with mock fetch; never run backend tests or migrations from this task.
- Update `README.md`, `REQUIREMENTS.md`, and `AI_LOG.md` with actual implementation and verification evidence. Separate student evidence, agent execution, and pending browser checks.
- Git restrictions for F0: do not commit, push, merge, switch branches, or create a pull request.
