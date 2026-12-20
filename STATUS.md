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
- Sign-in UI with client-side form validation, password visibility control, remember-me control, and clear feedback that authentication is not connected yet.
- Route placeholders for project library, create-video, storyboard, publishing queue, account settings, account creation, and password recovery.
- Static screens are not connected to production APIs, persistence, authentication, rendering jobs, or Instagram publishing.
- Knowmotion's separate `knowmotion` database now exists in the connected Atlas cluster with 14 empty application collections, four empty Better Auth collections, design indexes, and strict shared metadata validators. Better Auth field schema and indexes are still adapter-managed; field-specific app validators and the app connection are pending.
- Better Auth 1.7.31 with its MongoDB adapter is wired to the Next.js auth route. Email/password sign-in, sign-up, sign-out, server-side dashboard session checks, and `GET /api/v1/session` are implemented.
- The Stitch-aligned sign-in and sign-up forms call the auth client. Google sign-in is shown disabled until OAuth credentials exist; password-reset email still needs a delivery provider.

## Not built yet

- Live database-backed sign-in, sign-out, and account creation; the ignored local `.env.local` has no `MONGODB_URI` yet.
- Google OAuth credentials and password-reset email delivery. Email verification is disabled for the initial local slice and needs a launch policy.
- Persistent dashboard data, project CRUD, API clients, MongoDB integration, and owner-level authorization.
- Projects library, create-video form, storyboard editor/revision history, video generation/review, approvals, and publishing queue UI behavior.
- Instagram connection, scheduling/dispatch workers, notifications, deployment setup, and operational monitoring.
- Exact Space Grotesk and DM Sans font assets; current UI uses those font names with local system fallbacks so builds do not depend on a font network request.

## Next work

1. Add a least-privilege Atlas URI for the `knowmotion` database to ignored `.env.local`, then test registration, sign-in, session persistence, and sign-out against Atlas.
2. Complete collection-specific MongoDB validators; decide email-verification and session-duration policy, configure Google OAuth and email delivery, and let Better Auth add its indexes at startup.
3. Implement project listing and project creation against the OpenAPI contract, then build storyboard editing and conversational revisions.
4. Add generation progress and video review/approval flows.
5. Implement Instagram connection, queue scheduling, safe retry/reconciliation, and account settings.
6. Reconcile each slice with the Stitch screens and PRD, then choose deployment and retention settings.

## Validation and known setup notes

- `npm install --save-exact next@16.5.3` completed using registry access. npm reported six dependency advisories (two moderate and four high); review and resolve them before deployment.
- `npm run build` completed successfully for the Next.js app and all scaffold routes.
- Dashboard home and sign-in were opened and visually checked in the browser. No dashboard integration or end-to-end tests have been run.
- The development server is available at `http://localhost:3000` while this workspace session remains active.
- Next.js requires Node.js 20.9 or newer; this workspace currently uses Node.js 22.16.0.
- MongoDB Compass 1.54.1 is installed and launches on this Apple Silicon Mac running macOS 27.2.1. The older 1.49.0 install was replaced; the app connection is not configured yet.
- The `knowmotion` database bootstrap was applied through Compass and verified: 14 application collections plus four empty Better Auth collections, 51 indexes total (including MongoDB's 18 `_id` indexes), strict common-field validators on application collections, and zero documents. The four Better Auth collections currently have only their default `_id` indexes; the adapter will add auth indexes. Existing databases were left untouched.
- `npm run build`, `npm run test:auth`, and `npm run test:storyboard` passed. Browser checks confirmed sign-in and sign-up show a safe setup response without sending dummy test credentials to any external service. Live Atlas authentication has not run because `MONGODB_URI` is not configured.
- The Better Auth dependency install reported five npm advisories (two moderate, three high); review them before deployment.
