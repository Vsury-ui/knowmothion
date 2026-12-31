# Knowmotion project status

Updated: 2026-12-20

## Branch policy

- `main` is the stable branch and currently contains the published dashboard foundation.
- `dev` is the active development branch. Future milestone changes and this status file will be committed and pushed to `dev`.
- Changes reach `main` only when a milestone is reviewed and explicitly promoted.

## Built

- Product requirements, dashboard system design, API design, OpenAPI contract, and database design drafts are present in this repository.
- Existing local Remotion video prototype and single-project storyboard editor remain available through their original scripts.
- Next.js App Router scaffold added alongside the prototype, pinned to Next.js 16.5.3; original video/editor scripts remain intact.
- Signal Blue shared app shell with responsive desktop/mobile navigation.
- Dashboard home UI with featured water-cycle draft, recent project cards, publishing overview, and weekly consistency panel using static sample data.
- Sign-in UI with client-side form validation, password visibility control, and a working Better Auth email/password flow.
- Route placeholders for project library, create-video, storyboard, publishing queue, account settings, account creation, and password recovery.
- Most dashboard screens still use static sample data and are not connected to persistence, rendering jobs, or Instagram publishing.
- Knowmotion's separate `knowmotion` database now exists in the connected Atlas cluster with 14 application collections, four Better Auth collections, design indexes, and strict shared metadata validators. Better Auth adds its auth indexes at startup; field-specific app validators remain pending.
- Better Auth 1.7.31 with its MongoDB adapter is wired to the Next.js auth route. Email/password sign-in, sign-up, sign-out, server-side dashboard session checks, and `GET /api/v1/session` are implemented.
- The Stitch-aligned sign-in and sign-up forms call the auth client. Google sign-in is shown disabled until OAuth credentials exist; password-reset email still needs a delivery provider.
- Live Atlas auth validation passed: temporary account creation, sign-in, session lookup, sign-out, and rejection of the signed-out session. The temporary user and its related records were removed afterward.
- The project library, title-prefix search, cursor pagination, creation and brief editing now use owner-scoped Atlas records. The home page lists the creator's three most recent projects.
- Project APIs require a session. Mutations use origin and session-bound CSRF checks, idempotency keys, transactional writes, and version checks for edits.
- Live project workflow checks passed against Atlas for creation, retry replay, search, detail, editing, stale-version rejection and CSRF rejection. A dedicated test creator and sample project remain available for manual review. Test credentials are stored in an ignored local file.

## Not built yet

- Google OAuth credentials and password-reset email delivery. Email verification is disabled for the initial local slice and needs a launch policy.
- Persistent dashboard data beyond projects, storyboard editor and revision history, video generation/review, approvals, and publishing queue UI behavior.
- Instagram connection, scheduling/dispatch workers, notifications, deployment setup, and operational monitoring.
- Exact Space Grotesk and DM Sans font assets; current UI uses those font names with local system fallbacks so builds do not depend on a font network request.

## Next work

1. Decide email-verification and session-duration policy, configure Google OAuth and email delivery, and complete auth hardening.
2. Complete collection-specific MongoDB validators and owner-level authorization.
3. Connect storyboard generation, editing, and conversational revisions to saved projects.
4. Add generation progress and video review/approval flows.
5. Implement Instagram connection, queue scheduling, safe retry/reconciliation, and account settings.
6. Reconcile each slice with the Stitch screens and PRD, then choose deployment and retention settings.

## Validation and known setup notes

- `npm install --save-exact next@16.5.3` completed using registry access. npm reported six dependency advisories (two moderate and four high); review and resolve them before deployment.
- `npm run build` completed successfully for the Next.js app and all scaffold routes.
- Dashboard home and sign-in were opened and visually checked in the browser. The project workflow was checked over live HTTP, including the signed-in create page and its request token. Browser interaction with the project forms still needs manual review.
- The development server is available at `http://localhost:3000` while this workspace session remains active.
- Next.js requires Node.js 20.9 or newer; this workspace currently uses Node.js 22.16.0.
- MongoDB Compass 1.54.1 is installed and launches on this Apple Silicon Mac running macOS 27.2.1. The older 1.49.0 install was replaced.
- The `knowmotion` database bootstrap was applied through Compass and verified: 14 application collections plus four Better Auth collections, 56 indexes total after Better Auth startup (including 18 application `_id` indexes), strict common-field validators on application collections, and zero documents after live auth testing and cleanup. Existing databases were left untouched.
- `npm run build`, `npm run test:auth`, and `npm run test:storyboard` passed. Live Atlas auth checks passed for sign-up, sign-in, session, sign-out, and session invalidation; temporary test records were cleaned up. A direct MongoDB ping also succeeded.
- The Better Auth dependency install reported five npm advisories (two moderate, three high); review them before deployment.
