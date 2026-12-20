# Knowmotion dashboard API • V1 proposal

[Machine-readable contract](openapi.json) · [Database design](DATABASE_DESIGN.md) · [Dashboard architecture](DASHBOARD_SYSTEM_DESIGN.md) · [PRD](PRD.md)

The contract describes the proposed production dashboard. The local single-draft editor has separate routes. Paths below are relative to `/api/v1`. Each body and result name links conceptually to a schema in the OpenAPI file. A dash means no body. Examples illustrate shapes independently. Successful writes return the committed state or an accepted job.

| Operation | JSON body | HTTP result | Purpose |
|---|---|---|---|
| `GET /session` | - | 200 Session | Read signed-in creator |
| `POST /projects` | NewProject | 201 Project | Create a project with version 1 and no draft |
| `GET /projects` | - | 200 ProjectPage | List projects by recent activity |
| `GET /projects/{projectId}` | - | 200 Project | Open a project |
| `PATCH /projects/{projectId}` | UpdateProject | 200 Project | Replace title and creative brief |
| `POST /projects/{projectId}/ideas` | Version | 202 Job | Suggest ideas using the saved brief |
| `POST /projects/{projectId}/storyboards` | Version | 202 Job | Generate a draft from the current brief |
| `GET /projects/{projectId}/revisions` | - | 200 RevisionPage | Browse draft history |
| `GET /projects/{projectId}/revisions/{revisionId}` | - | 200 Revision | Read a specific draft |
| `POST /projects/{projectId}/revisions` | Edit | 201 Revision | Save an edited or restored copy as a new draft |
| `POST /projects/{projectId}/revisions/{revisionId}/changes` | RequestChange | 202 Job | Revise the current saved storyboard conversationally |
| `GET /voices` | - | 200 VoicePage | List enabled English voice choices |
| `POST /projects/{projectId}/videos` | Render | 202 Job | Freeze the revision and start rendering |
| `GET /jobs` | - | 200 JobPage | List generation activity |
| `GET /jobs/{jobId}` | - | 200 Job | Poll progress and result |
| `POST /jobs/{jobId}/retry` | - | 202 Job | Retry a definitely failed and retryable operation |
| `GET /videos` | - | 200 VideoPage | List completed and in-progress versions |
| `GET /videos/{videoId}` | - | 200 Video | Read an exact version |
| `GET /videos/{videoId}/media` | - | 200 Media | Issue temporary preview or download access |
| `POST /videos/{videoId}/approve` | - | 200 Video | Approve one ready version |
| `POST /videos/batch-approve-and-queue` | Batch | 200 Results | Approve and allocate upcoming slots in input order |
| `GET /instagram` | - | 200 Connection | Read connection health |
| `POST /instagram/connect` | - | 200 Connect | Begin Instagram authorization |
| `GET /instagram/callback` | - | 303 - | Consume state and redirect to settings |
| `DELETE /instagram` | - | 204 - | Disconnect and block pending dispatch |
| `GET /schedule` | - | 200 Schedule | Read the active schedule or return 404 if absent |
| `PUT /schedule` | Schedule | 200 Schedule | Create with version zero or replace with current version |
| `POST /posts` | Queue | 201 Post | Reserve a future slot for an approved video |
| `GET /posts` | - | 200 PostPage | Browse the publishing queue and history |
| `GET /posts/{postId}` | - | 200 Post | Inspect publication status |
| `PATCH /posts/{postId}` | Move | 200 Post | Move a scheduled post to a free slot |
| `POST /posts/{postId}/replace` | Replace | 200 Post | Explicitly replace with another approved version |
| `POST /posts/{postId}/cancel` | Version | 200 Post | Cancel a scheduled post |
| `POST /posts/{postId}/retry` | Move | 200 Post | Schedule a definite failure for a new attempt |
| `GET /notifications` | - | 200 NoticePage | List creator notifications |
| `POST /notifications/{noticeId}/read` | - | 200 Notice | Mark a notification read |

## Authentication contract

Better Auth owns authentication at `/api/auth`; dashboard resources remain under `/api/v1`. The endpoint names below follow Better Auth's documented [email/password](https://better-auth.com/docs/authentication/email-password) and [Google](https://better-auth.com/docs/authentication/google) routes. Keep the app's auth client typed against the installed Better Auth version. The dashboard must not parse or store Better Auth's raw token/session response body. After sign-in, call `GET /api/v1/session` to obtain the app's stable creator shape.

| Operation | Request JSON | Successful response and behavior |
|---|---|---|
| `POST /api/auth/sign-in/email` | `{"email":"asha@example.edu","password":"…","rememberMe":true,"callbackURL":"/home"}` | `200`; Better Auth sets the `km.session_token` HttpOnly cookie. Client then loads `GET /api/v1/session` and navigates to the allowlisted same-origin route. Invalid credentials return an auth error; show a generic inline message. |
| `POST /api/auth/sign-up/email` | `{"name":"Asha Patel","email":"asha@example.edu","password":"…","callbackURL":"/"}` | `200`; create the creator identity. The initial local setup auto-signs in and does not require email verification; set the production policy before public launch. |
| `POST /api/auth/sign-in/social` | `{"provider":"google","callbackURL":"/home"}` | `200`; returns the authorization URL/redirect instruction from Better Auth. Browser follows the provider flow; the `/api/auth/callback/google` callback establishes the session and returns to an allowlisted route. |
| `POST /api/auth/sign-out` | No body | `200`; revoke the current session and expire its cookie. Client clears cached creator data and navigates to `/sign-in`. Saved projects and drafts remain. |
| `POST /api/auth/request-password-reset` | `{"email":"asha@example.edu","redirectTo":"/reset-password"}` | `200`; return the same acknowledgement whether the address exists or not, and send a reset email only for an eligible account. `redirectTo` is same-origin and allowlisted. |
| `POST /api/auth/reset-password` | `{"newPassword":"…","token":"one-time-reset-token"}` | `200`; consume the reset token and update the password. Revoke all active sessions on reset. Expired or consumed tokens return an auth error and the UI offers a fresh reset request. |
| `GET /api/v1/session` | No body; requires `km.session_token` | `200` `Session`; `401` when signed out or expired. Use this response as the dashboard bootstrap. |

All auth calls use HTTPS and same-origin requests. `callbackURL` and `redirectTo` accept only relative app routes from an allowlist; reject external URLs to prevent open redirects. The password form uses Better Auth's documented default limits (8–128 characters) unless an explicit product policy changes them. Never log passwords, reset tokens, session tokens, authorization codes, or provider payloads. Rate-limit sign-in and password-reset requests, and avoid revealing whether an email is registered. Google sign-in is included because the approved Stitch screen presents it; provider credentials and callback registration remain deployment secrets/configuration.

Email verification, whether sign-up immediately creates a session, and whether Google-only accounts may later set a password are open product/configuration choices. The screen's “Remember me” checkbox maps to Better Auth `rememberMe`; the persistent cookie lifetime must be chosen in auth configuration. No organization/team roles are in V1: each authenticated user is the owner of their own records.

The repository does not yet include a Better Auth dependency. Pin a compatible release when implementation starts, then confirm the generated route and cookie configuration against that release before treating the OpenAPI auth paths as executable behavior.

## Session and transport

Better Auth owns sign-in, sign-out, session renewal and verification under the separate auth handler. The configured cookie prefix is `km`, which yields the `km.session_token` session cookie. Resolve the user from that session on every dashboard request. Return 401 after expiry and resume only an allowlisted creator route after sign-in. Use HTTPS, Secure, HttpOnly and SameSite=Lax cookies. Dashboard mutations require matching origin, session-bound CSRF token and Idempotency-Key. Auth routes use Better Auth's own origin/CSRF protections and are exempt from dashboard idempotency keys. Reject unknown dashboard fields and client-supplied ownership. Return 404 for inaccessible records, including mismatched parent IDs. Never cache private responses in shared caches.

Use JSON in UTF-8, opaque IDs, UTC timestamps with explicit offsets and integer milliseconds for media. Trim strings and reject whitespace-only required fields. Omit absent optional fields. Proposed request cap is 128 KiB with 413 on excess and 415 for unsupported content types. Source input is plain text. Require distinct scene IDs, allow listed templates only when enabled, and reject unavailable voices. Catalog IDs refer to server-side provider mappings. The planned diagram types still need renderer support.

For lists default to 20 items. Sort by updatedAt descending then ID descending for projects and videos, createdAt descending then ID for history, notifications and jobs, scheduledAt ascending then ID for posts, name then ID for voices. Opaque cursors bind owner, filters and last sort tuple. Omitted nextCursor means end. Reject invalid cursors with 400. Search matches a normalized title prefix. Status filters use the resource enum.

## Request and response walkthrough

Create a project with POST /projects. Example body and 201 result follow in order.

```json
{"title":"Rain","brief":{"topic":"How rain forms","audience":"Students","tone":"Friendly","seconds":45}}
```
```json
{"id":"p1","title":"Rain","brief":{"topic":"How rain forms","audience":"Students","tone":"Friendly","seconds":45},"version":1,"updatedAt":"2027-01-10T03:30:00Z"}
```

Request ideas with the project version. Poll the returned job and save the chosen idea as the brief topic before generating. POST /projects/p1/storyboards with the current version. A successful job returns revisionId. Reload the project for its new version and fetch the revision. Save any direct edits before requesting a conversational change. For example, POST /projects/p1/revisions/r1/changes might receive the following input and return 202.

```json
{"version":2,"instruction":"Simplify the second scene."}
```
```json
{"id":"j2","projectId":"p1","kind":"revision","status":"queued","stage":"Waiting","progress":0}
```

Poll GET /jobs/j2 starting at two seconds, backing off to ten seconds. Pause in background tabs and refresh on focus. A successful result looks like this.

```json
{"id":"j2","projectId":"p1","kind":"revision","status":"succeeded","stage":"Saved","progress":100,"revisionId":"r2"}
```

A revision job may advance the draft only when both expected version and base revision still match. On conflict retain local edits, fetch the latest draft and offer comparison or resubmission. Restore by submitting the selected historical story as a new edit against the latest version. Include only the current project's relevant conversation ancestry. Starting a new generated story resets context. No storyboard approval is needed.

POST /projects/p1/videos with {"revisionId":"r2","voiceId":"voice1"} returns a job with a new videoId. The job uses frozen inputs even if a subsequent edit occurs. Ideas jobs return ideas, storyboard and revision jobs return revisionId, and completed renders return videoId. Failed jobs include error. A safe retry returns a new job linked to the failed one. For failed renders allocate a fresh video version. A duration above 60,000 ms requires shorter narration and a new render. Never truncate. Ready and approved videos support temporary playback or download. Refresh expired links by requesting access again.

## Approval and queue behavior

POST /videos/batch-approve-and-queue accepts up to 50 distinct IDs. Each item commits independently. A structurally valid request returns 200 even with mixed results. For example, a request containing v1, v2 and v3 can return the following result.

```json
{"items":[{"videoId":"v1","outcome":"queued","postId":"q1"},{"videoId":"v2","outcome":"approved_only","reason":"NO_FREE_SLOT"},{"videoId":"v3","outcome":"rejected","reason":"VIDEO_NOT_READY"}]}
```

Approval is repeatable for an identical approved asset. Missing connection, missing schedule or exhausted slots leave eligible items approved_only. An inaccessible item returns rejected with NOT_FOUND. An existing active post for the same version returns its original postId. Queue only approved assets and reserve the earliest available schedule occurrence within a proposed 30-day window. Retry just the unresolved items with a new key after fixing prerequisites. For transport failures replay the identical request with the original key.

Connect redirects the creator to the returned authorization URL. The callback requires the same session, a single-use state and exactly one of code or error. Exchange server-side and redirect to a fixed settings page. A denial leaves existing connection data intact. Disconnect blocks dispatch and invalidates local credentials. A different Instagram identity cannot inherit earlier posts.

Schedule weekdays run Monday 1 through Sunday 7. Use a named IANA zone and a 24-hour local time. Skip nonexistent local times and choose the earlier instant on repeated times. Show the resolved instant before saving. Existing reservations keep their UTC instant when a rule changes. Disabling stops dispatch. Missed reservations require explicit rescheduling. A scheduled post can move, cancel or switch to another approved version of the same project only before claim. A retry needs a definite failure and an available future slot. Uncertain outcomes stay blocked pending provider reconciliation.

## Failure and replay contract

Every error uses the Error schema. Field paths such as story.scenes.1.heading point to invalid input. Show the request ID for support. Codes include STALE_VERSION, SLOT_TAKEN, POST_CLAIMED, APPROVAL_REQUIRED and KEY_REUSED for 409, INVALID_INPUT and DURATION_EXCEEDED for 422, and RATE_LIMITED or UNAVAILABLE for 429 or 503. Honor Retry-After when supplied. Do not automatically replay an unknown publishing outcome.

Scope a key to owner, method and canonical resource path. Compare a canonical body digest before testing version preconditions on replay. Replay a completed response for 24 hours. Return 409 IN_PROGRESS for concurrent use or KEY_REUSED for a different body. Resume interrupted batches from stored item outcomes. Expired OAuth links need a fresh connect request. Never persist temporary media links in replay records.

## Stitch review checklist

Design the empty dashboard, draft conflict, active render, failed render with prior video available, approved video awaiting setup, mixed batch, empty slot notice and uncertain publish state. Sign-in maps to Better Auth email and Google routes; sign-out revokes the current session; recovery includes request-reset, reset-password, invalid/expired-token and success states. The current Stitch set has the sign-in link but not the recovery screens yet. Use the job and video IDs to distinguish an in-progress draft from an older queued version. For each screen confirm the primary action, recovery action and disabled controls against the corresponding endpoint.
