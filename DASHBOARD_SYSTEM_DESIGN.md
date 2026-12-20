# Knowmotion — Dashboard System Design

**Status:** Proposed implementation design  
**Scope:** V1 creator dashboard; English-language explainers  
**Sources:** [PRD](PRD.md), [pipeline design](PIPELINE_TECHNICAL_DESIGN.md). This design does not supersede either document.

## 1. Purpose and scope

Give creators a single place to turn an idea into an approved video and manage its Instagram publication. The primary workflow is **Idea → Review storyboard → Generate video → Publish**. A storyboard does not need formal approval; a specific completed video version must be explicitly approved before queueing or automatic publication.

V1 includes sign-in, projects and saved drafts, idea assistance, editable storyboard and conversational revisions, generation status, preview and download, individual and batch approval, account connection, scheduling, queue management, and recovery from failures. Usage billing, brand kits, complex character animation, other languages, and mandatory storyboard approval are out of scope. The V1 PRD specifies videos up to 60 seconds; the separately authorized 60–90-second local prototype does not change this requirement.

## 2. Existing state and open decisions

The current local prototype uses Node, Gemini, ElevenLabs and Remotion and has a single-project storyboard editor and video samples. It is not a production dashboard: accounts, persistence services, access controls, job processing, approvals and publishing remain to be built. Treat prototype data and outputs as development artifacts, not production records.

Decisions required before production implementation: worker and scheduler hosting; eligible Meta account and application review; plan-specific hosting and scheduling limits; provider quotas, models and voice IDs; data retention; operational budget; media specifications and temporary asset delivery; notification channels; and whether existing local drafts need migration. Until these are decided, the proposed mechanisms below are design choices, not deployed capabilities. The Instagram account is not yet connected according to the PRD.

## 3. Users and experience

An authenticated creator sees only their own projects, video versions, account connection and queue. The dashboard offers:

- **Home:** recent projects, active jobs, actionable failures and upcoming scheduled posts.
- **Projects:** create, list, search and reopen drafts; show clear generation and approval states.
- **Idea and storyboard:** enter topic or source text, choose audience, tone and desired length; request ideas; review and edit per-scene narration and visuals; request a natural-language revision. Edits create a new draft version.
- **Generation and review:** select an English voice, render the frozen storyboard revision, monitor progress, preview captions and audio, request a revision and download the completed video.
- **Approval and queue:** approve a completed immutable video, or batch approve and queue eligible selections; explain per-item failures. Show scheduled, publishing, published and failed posts; reschedule or remove a scheduled post.
- **Settings:** connect or disconnect Instagram, configure a daily or other supported schedule and time zone, and resolve expired access.

An approved video stays available when Instagram or a schedule is missing. A changed video is a new draft; an existing queued approved version is replaced only after explicit approval and replacement by the creator. An empty slot must never publish an unapproved video.

## 4. Architecture

```mermaid
flowchart LR
  B[Browser dashboard] --> W[Next.js web and API]
  W --> A[Better Auth]
  W --> D[(MongoDB)]
  W --> R[Private Cloudflare R2]
  W --> J[Durable jobs]
  J --> X[Background worker]
  X --> G[Gemini]
  X --> E[ElevenLabs]
  X --> V[Remotion renderer]
  X --> R
  S[Scheduler] --> P[Publishing worker]
  P --> D
  P --> R
  P --> M[Meta Instagram API]
```

Next.js serves the interface and authenticated API; MongoDB stores durable state and job records; R2 stores private assets. A separate execution environment handles long-running provider and render jobs. A shared scheduler dispatches due jobs, with workers claiming them atomically. Hosting and scheduler products remain unselected; do not assume a web request can safely render a video or that a particular cron plan supports the required cadence.

## 5. Domain model

Every creator-owned record carries `ownerId`, creation and update timestamps. IDs are opaque and server-generated.

| Entity | Key fields and relationships |
| --- | --- |
| User/session | Better Auth identity, session and security metadata. |
| Project | Owner, title, current draft revision, lifecycle state. |
| Storyboard revision | Project, revision number, topic/source reference, audience, tone, scenes, narration, template data, selected voice and generation metadata. |
| Video version | Project, frozen storyboard revision, asset key, checksum, duration, status and approval metadata. |
| Generation job | Type, owner/project/version, state, progress, attempts, operation key, lease and checkpoint references. |
| Instagram connection | Owner, provider account reference, encrypted credential reference, scopes and connection/expiry status. |
| Schedule | Owner, cadence, local time, IANA time zone, enabled state. |
| Scheduled post | Owner, schedule slot, approved immutable video version, connection, scheduled UTC instant, state, attempts and provider references. |
| Notification | Owner, type, related entity, read state and timestamps. |

Index owner/project lookups, job status and next-attempt time, and post status and scheduled time. Add unique indexes for operation keys and account/schedule/slot identity. Use conditional writes for claims and state transitions and transactions for cross-record invariants where supported. Source and generated media live in private R2; MongoDB stores references, not embedded media.

## 6. API boundary

All operations authenticate the session, validate input and authorize ownership server-side. IDs are not authorization. Suggested endpoints, to be finalized with implementation:

- `POST /api/projects`, `GET /api/projects`, `GET /api/projects/:id` and `PATCH /api/projects/:id`.
- `POST /api/projects/:id/ideas`, `POST /api/projects/:id/storyboards` and `POST /api/projects/:id/storyboards/:revision/revisions`.
- `POST /api/projects/:id/videos`, `GET /api/jobs/:id`, `GET /api/videos/:id` and authenticated preview/download access.
- `POST /api/videos/:id/approve`, `POST /api/videos/batch-approve-and-queue`.
- `POST /api/instagram/connect`, callback and disconnect operations; schedule create/update; queue list, reschedule, remove and explicit replacement operations.

Mutations require validated request bodies, CSRF protection where applicable, bounded input and concurrency checks. Revision updates include an expected version; return a conflict instead of silently overwriting another edit. Long-running operations return a job identifier and status rather than holding a web request open. Use idempotency keys for safe retried requests; do not log provider tokens, source content, or signed URLs.

## 7. Generation and revision flow

1. Create a project and save idea, source and creative direction. Limit source size and supported formats, treating all source text as untrusted.
2. Gemini returns structured storyboard data conforming to a server-side schema. Validate scene count, lengths, supported templates and identifiers; reject executable code and arbitrary asset URLs. Display editable narration and visual plans, and warn that AI output requires review.
3. Direct edits and conversational revisions create new storyboard revisions. Protect unsaved edits and allow recovery after provider failure. Limit conversation context and retain only what is needed for continuity, subject to retention policy.
4. Freeze a revision and create an idempotent generation job. Generate ElevenLabs narration and alignment, compute caption timing and scene lengths, then render with Remotion. Reuse audio only when compatible with the new revision.
5. Validate actual output duration against the V1 60-second maximum, dimensions, decodability and audio. Do not silently truncate speech. Store the completed immutable asset and checksum, then expose preview, download and approval.

The local prototype’s water-cycle templates and generic placeholder do not satisfy the broader planned diagram vocabulary. Implement and evaluate reusable flows, comparisons, timelines, arrows and step sequences before claiming general-purpose visual generation. Caption timing and duration estimates must be checked against actual audio.

## 8. Approval and publishing invariants

- Approve only an owned, successfully rendered, immutable video version; record the version, checksum, approver and time.
- Queue only that approved version. Batch actions validate each item independently and return per-item success or failure.
- Editing never mutates a queued asset. Replacement requires approval of the new version and an explicit conditional update while the post remains scheduled.
- A dispatcher claims a due post atomically and rechecks approval, ownership, connection and asset availability. If already claimed, reject reschedule, cancellation or replacement and show current status.
- Store provider container and publish identifiers. Retry only definite transient failures with limits and backoff. An ambiguous provider response enters `reconciliation_required`; investigate provider state before any retry to avoid duplicate posts.
- Resolve schedule occurrences in the selected IANA time zone and persist UTC instants. Define daylight-saving behavior and prevent duplicate slots. If no eligible video is available, notify rather than publish.

## 9. State, jobs and failures

Storyboard revisions are drafts and are not formally approved. Video versions transition `rendering → ready → approved`, with `failed` on errors. Scheduled posts transition `scheduled → publishing → published`, or `failed`, `cancelled`, or `reconciliation_required`. Jobs use `queued`, `running`, `succeeded`, and `failed`, with attempts, lease expiry, progress and checkpoints.

Workers claim jobs atomically, renew leases, and resume or retry safely after a crash. Distinguish validation, permission, quota, transient provider and uncertain-outcome failures. Show actionable messages, preserve the draft and prior completed versions, and permit appropriate retries. Show connection and schedule prerequisites before queueing; surface partial batch outcomes.

## 10. Security, privacy and operations

- Store provider credentials in a secret manager; encrypt Instagram tokens at rest and restrict decryption to the publisher. Never expose secrets to the browser, logs or source control.
- Protect sessions and enforce ownership at every API, job and asset boundary. Use private object storage and short-lived scoped asset access. Validate uploads for size and type.
- Treat user input and model output as untrusted. Restrict render components and asset sources; constrain renderer network access. Protect worker and scheduler endpoints.
- Define retention, deletion, backup and incident response before production. Avoid logging content, personal data and signed URLs; use internal identifiers and error categories.
- Monitor job completion, failure rates, render duration, queue age, publish lag, retries and ambiguous outcomes. Alert on stuck jobs, expiring connections and repeated failures. Define service objectives and cost limits after infrastructure selection.

## 11. Verification and rollout

Test ownership isolation, session expiry, malformed requests and unsafe assets; draft conflicts and revision history; provider timeouts and invalid responses; caption alignment, pronunciation and actual duration; rendering and media integrity; approval and batch eligibility; schedule time zones and daylight-saving transitions; empty queues; duplicate jobs and expired leases; publishing failures and ambiguous outcomes. Test accessibility, keyboard navigation and narrow phone-sized layouts. Verify current Meta requirements before implementing the connection and publishing flow.

Suggested milestones: (1) authenticated project and draft management; (2) storyboard editing and generation jobs; (3) video review, immutable versions and approvals; (4) Instagram connection, scheduling and queue; (5) operational hardening and end-to-end acceptance. Sequence is proposed, not a claim that any milestone is complete. Pilot locally or in a controlled environment before external deployment.
