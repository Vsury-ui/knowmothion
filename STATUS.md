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

## Not built yet

- Better Auth configuration, real sign-in/sign-out sessions, Google OAuth, account registration, and password recovery.
- Persistent dashboard data, project CRUD, API clients, MongoDB integration, and owner-level authorization.
- Projects library, create-video form, storyboard editor/revision history, video generation/review, approvals, and publishing queue UI behavior.
- Instagram connection, scheduling/dispatch workers, notifications, deployment setup, and operational monitoring.
- Exact Space Grotesk and DM Sans font assets; current UI uses those font names with local system fallbacks so builds do not depend on a font network request.

## Next work

1. Complete collection-specific MongoDB validators and connect the app using a least-privilege Atlas database user and an untracked local connection string.
2. Configure Better Auth with the MongoDB adapter, decide email-verification and session-duration policy, and let the adapter create its auth collections.
3. Add sign-out and password-recovery screens and connect all auth states to the API contract.
4. Implement project listing and project creation against the OpenAPI contract, then build storyboard editing and conversational revisions.
5. Add generation progress and video review/approval flows.
6. Implement Instagram connection, queue scheduling, safe retry/reconciliation, and account settings.
7. Reconcile each slice with the Stitch screens and PRD, then choose deployment and retention settings.

## Validation and known setup notes

- `npm install --save-exact next@16.5.3` completed using registry access. npm reported six dependency advisories (two moderate and four high); review and resolve them before deployment.
- `npm run build` completed successfully for the Next.js app and all scaffold routes.
- Dashboard home and sign-in were opened and visually checked in the browser. No dashboard integration or end-to-end tests have been run.
- The development server is available at `http://localhost:3000` while this workspace session remains active.
- Next.js requires Node.js 20.9 or newer; this workspace currently uses Node.js 22.16.0.
- MongoDB Compass 1.54.1 is installed and launches on this Apple Silicon Mac running macOS 27.2.1. The older 1.49.0 install was replaced; the app connection is not configured yet.
- The `knowmotion` database bootstrap was applied through Compass and verified: 14 application collections plus four empty Better Auth collections, 51 indexes total (including MongoDB's 18 `_id` indexes), strict common-field validators on application collections, and zero documents. The four Better Auth collections currently have only their default `_id` indexes; the adapter will add auth indexes. Existing databases were left untouched.
