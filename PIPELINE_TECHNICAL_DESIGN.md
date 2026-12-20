# Knowmotion — Video Pipeline Technical Design

**Status:** Design draft  
**Product scope:** V1, English, videos up to 60 seconds  
**Related document:** [PRD](PRD.md)

## 1. Purpose and decisions

This document describes how Knowmotion turns a creator's idea into an explainer video and publishes an approved version to Instagram. The creator sees four steps: **Idea → Review storyboard → Generate video → Publish**.

The product uses Next.js, Node.js, MongoDB, Cloudflare R2, Vercel, Better Auth, Gemini, ElevenLabs, Remotion, and the Meta Instagram API. Gemini, ElevenLabs, and Remotion are selected tools; no separate selection pilot is planned. The precise background execution and render infrastructure is an implementation decision, not an already provisioned service.

**Key invariants**

1. A storyboard can be edited and generated without a formal storyboard approval.
2. Only a completed, explicitly approved, immutable video version may be scheduled or automatically published.
3. Editing creates a new draft; an already scheduled version remains unchanged until its replacement is approved and explicitly selected.
4. An approved video waits in the dashboard if Instagram or a schedule is missing.
5. An empty daily slot never causes an unapproved video to be published.
6. Each account can access only its own projects, assets, connections, and publishing records.

## 2. System overview

```mermaid
flowchart LR
    U[Creator] --> UI[Next.js on Vercel]
    UI --> AUTH[Better Auth]
    UI --> API[Node.js API and orchestration]
    API --> DB[(MongoDB)]
    API --> R2[(Cloudflare R2)]
    API --> G[Gemini]
    API --> J[Durable job records]
    J --> W[Background job runner]
    W --> G
    W --> T[ElevenLabs]
    W --> R[Remotion render worker]
    W --> R2
    S[Scheduler / due-job dispatcher] --> DB
    S --> P[Publishing worker]
    P --> R2
    P --> M[Meta Instagram API]
    P --> DB
```

The web application and API run on Vercel. MongoDB stores durable state and job records; R2 stores media. A background execution environment runs Remotion and other long-running work. **Proposed but not selected:** a separate container worker or an external Remotion-compatible rendering service. Vercel remains the web hosting choice; this design does not assume Vercel request functions can safely render all videos within their runtime limits.

A shared scheduler wakes a due-job dispatcher; it does not create a separate infrastructure cron job per creator. For a V1 implementation, MongoDB can serve as the durable job store with atomic claims and leases; the actual scheduler and worker hosting must be selected and verified before implementation. Vercel Cron is a candidate only if its plan's frequency, execution limits, and commercial terms satisfy the service's needs. Delivery timing is best effort; do not promise an exact-to-the-second posting SLA without validating the chosen service.

## 3. Component responsibilities

| Component | Responsibility |
| --- | --- |
| Next.js and Better Auth | Account sign-in, session handling, four-step UI, dashboard, and authorized API access. |
| Node.js API | Validate input, check ownership, manage versions and approvals, create jobs, and expose project and queue status. |
| MongoDB | Store users, projects, version metadata, approvals, scheduled posts, provider references, and durable jobs. |
| Cloudflare R2 | Store uploaded sources, narration, captions, rendered video, and preview assets in private storage. |
| Gemini | Generate ideas, scene-by-scene narration and animation plans, and conversational edits in a constrained structure. |
| ElevenLabs | Produce English narration and alignment data for timing scenes and captions. |
| Remotion | Render the selected templates, narration, and captions into a vertical video. |
| Background runner | Execute generation stages, persist checkpoints, handle retries, and delegate rendering. |
| Scheduler and publisher | Claim due approved posts, interact with Meta, reconcile outcomes, and persist publication status. |

## 4. Video generation pipeline

### 4.1 Intake and planning

1. Authenticate the creator; create a project linked to their account.
2. Accept a topic or source text, or have Gemini propose ideas. Validate size and supported input format before processing. Treat submitted source material as untrusted content.
3. Request a structured storyboard from Gemini using a schema: title, target audience, language, scene order, narration, visual template, template data, and suggested caption. Gemini selects only from supported diagram types; it does not generate executable application code.
4. Validate the response server-side for required fields, supported template identifiers, safe text length, and reasonable scene count. An estimate based on narration length provides early feedback; the final rendered duration must be at most 60 seconds.
5. Persist the draft storyboard and present it for direct or conversational editing. Record a new draft revision for changes. No approval is needed to generate a video.

Supported template families in the single V1 style: arrows, flows, comparisons, timelines, labels, and step-by-step diagrams, composed with text, icons, shapes, and illustrations. Each template has documented input fields and layout limits. Use known licensed assets; do not allow arbitrary generated code or remote resource URLs in the render process.

### 4.2 Narration, timing, and captions

1. On **Generate video**, freeze the current storyboard as the input revision and create a generation job with a unique request key.
2. Generate English narration using the selected voice; V1 offers multiple English voices. Capture audio and provider timing/alignment, retaining the exact text and voice parameters used.
3. Convert alignment into word or phrase timings and captions, normalize timestamps to each scene's start, and compute scene durations from actual audio plus bounded transitions.
4. Check caption line length, contrast, screen-safe placement, and overall runtime. If the actual duration exceeds 60 seconds, stop and ask the creator to shorten or revise the content; do not silently cut narration.
5. Persist audio, caption data, and job checkpoints to R2 and MongoDB. On a visual-only revision, reuse compatible narration and timing; narration edits regenerate the affected audio and subsequent timeline timings.

ElevenLabs provides text-to-speech responses with character timing. The application must transform and validate these timings; synchronized captions are not guaranteed merely by selecting the API.

### 4.3 Render, validate, and review

1. Build a deterministic Remotion composition from the validated scene plan, animation templates, approved asset references, narration, and timed captions. Use one default visual style.
2. Render asynchronously in the selected render environment; track render ID and progress as available. Produce a vertical MP4 and ensure its media format meets the current Instagram publishing requirements.
3. Verify output exists, can be decoded, includes audio, has expected dimensions, and is no longer than 60 seconds. Treat failures as actionable generation failures.
4. Save the video in R2 and its metadata in MongoDB as a completed, unapproved video version. Show preview, revision, and download options.
5. The creator may approve the exact completed version. Approval is tied to its immutable video asset and content version, not just the project.

## 5. Data model

Illustrative collections; schemas and indexes should be implemented and versioned in code. All creator-owned documents include `ownerId` and timestamps.

| Collection | Main fields |
| --- | --- |
| `users` / auth data | Better Auth user and session records; account identity. |
| `projects` | `ownerId`, title, current draft revision, creation and update times. |
| `storyboardVersions` | `projectId`, revision, scene plan, selected voice, state, input and model metadata. |
| `videoVersions` | `projectId`, source storyboard revision, R2 object key and checksum, duration, render status, approval status and approval timestamp. |
| `generationJobs` | Version reference, stage, status, attempts, lease owner/expiry, checkpoint data, errors. |
| `instagramConnections` | `ownerId`, provider account identifier, encrypted token reference, connection status and expiry metadata. |
| `schedules` | `ownerId`, local posting time, IANA time zone, cadence and enabled state. |
| `scheduledPosts` | Owner, approved `videoVersionId`, Instagram connection, scheduled UTC time, state, attempt and provider references. |
| `notifications` | Owner, event type, read status, related project or post. |

Indexes: owner and project lookups; `(status, nextAttemptAt)` for jobs; `(status, scheduledAt)` for due posts; and unique request/operation keys where relevant. For daily slots, use a unique account/schedule/slot key to prevent duplicate queue entries. Use MongoDB transactions for cross-document invariants where the deployment supports them; use atomic conditional updates for individual job claims.

## 6. State and approval model

Use separate state machines; a single project can have an approved queued version and a newer draft at the same time.

- **Storyboard revision:** `draft → generating → completed` or `failed`.
- **Video version:** `rendering → ready → approved`; failed renders use `failed`. A changed video is a new version, not a mutation of an approved asset.
- **Scheduled post:** `scheduled → publishing → published`, or `failed` / `cancelled`. A publish with an uncertain provider response becomes `reconciliation_required` until its outcome is established.

Approval is a server-side authenticated action. Check that the video belongs to the creator, is fully rendered and valid, and matches the immutable asset being approved. Store version ID, asset checksum, approval time, and approver. Batch approval validates each selected item independently and reports successes and failures; it does not claim success for incomplete videos. Batch queueing applies only to approved items and requires a valid connection and applicable schedule.

When replacing a queued version, approve the replacement first, then conditionally update the scheduled post while it is still `scheduled`. If dispatch has already claimed the post, reject the replacement or cancellation and show its current status; an external publish already in flight cannot be reliably undone.

## 7. Scheduling and Instagram publication

1. Creator connects an eligible professional Instagram account through the chosen Meta login flow and grants the required permissions. Encrypt tokens at rest, restrict access, track expiry, and handle revocation or reconnect requests.
2. Creator configures an enabled schedule and IANA time zone. Resolve each occurrence to UTC and persist the scheduled instant; define and test daylight-saving transitions. A daily schedule consumes the next eligible approved queued video according to a visible ordering rule.
3. At or after the scheduled time, the dispatcher atomically claims due posts. Recheck the version's approval, connection, scheduled state, and asset immediately before dispatch. Apply a lease and persist the attempt identifier.
4. Obtain a temporary URL that Meta can fetch for the approved R2 video, with an expiry sufficient for upload/processing. Confirm that the chosen Meta upload flow accepts the URL; do not expose a permanently public bucket. Treat the URL as a secret and exclude it from logs.
5. Create the Instagram media container, persist its provider ID, check readiness using Meta's current documented flow, then publish it. Persist the resulting media ID and mark the post `published` only when confirmed.
6. If the provider reports a definite transient failure, retry with backoff and limits. If the request may have succeeded but its response was lost, mark it `reconciliation_required`; check provider state before any further publish attempt. Never blindly create another post or promise exactly-once delivery when the provider response is ambiguous. Escalate unresolved outcomes for manual review.
7. If the account is disconnected, credentials expire, the video fails validation, or the daily queue is empty, do not publish. Show an actionable dashboard notification; reconnect or resolve before retrying.

Meta's account eligibility, access permissions, review requirements, rate limits, and supported video specifications must be checked against the current API documentation during implementation. The owner has said the Instagram account will be created and connected during implementation; it is not yet connected.

## 8. Jobs, retries, and recovery

- Create each stage as a durable job with `queued`, `running`, `succeeded`, and `failed` states, a stable operation key, attempt count, next-attempt time, and lease expiry.
- Claim work using an atomic conditional update; renew leases during work. A stale job can be reclaimed after lease expiry, but every stage must tolerate duplicate execution.
- Persist provider job IDs and output references before advancing the checkpoint. Use bounded exponential backoff with jitter for retryable errors and distinguish invalid input, permission errors, and rate limits.
- Deduplicate safe internal operations using unique keys and conditional writes. External side effects such as Instagram publishing require provider reconciliation; a local idempotency key alone cannot guarantee exactly-once publication.
- Keep failed projects and prior completed assets available. Expose progress and a retry action; avoid logging source content, tokens, presigned URLs, or unnecessary personal information.

## 9. Security and access

- Validate Better Auth sessions and ownership on every project, job, approval, asset, schedule, and connection request.
- Keep provider secrets and encryption keys in the hosting environment's secret manager. Encrypt Instagram credentials and restrict decryption to the publisher.
- Use private R2 objects and narrowly scoped, short-lived signed upload/download URLs. Validate uploads by type and size; never trust user-supplied object keys.
- Treat source text and AI output as untrusted; validate scene schemas, sanitize displayed text, and keep the renderer limited to known components and assets.
- Authenticate scheduler and worker endpoints and restrict their permissions. Restrict renderer network access and validate external asset retrieval.
- Define retention and deletion behavior for account data and media during implementation; never claim it is already implemented.

## 10. Interfaces and observable outcomes

Suggested application operations, subject to implementation:

- Create/list projects; save and revise storyboards; request generation and retrieve progress.
- List configured English voices; preview, download, and revise video versions.
- Approve one finished version or a batch; queue, reschedule, remove, or replace an approved version.
- Connect/disconnect Instagram; configure a posting schedule; view queue and publication results.

Measure job success/failure, stage latency, render duration, queue age, publishing lag, retries, and uncertain publication outcomes. Log internal identifiers and error categories, not secrets or generated signed links. Alert on repeated failures, stuck jobs, expired connections, or a growing backlog.

## 11. Verification

- **Planning and editing:** Validate malformed Gemini output, unsupported scene types, untrusted inputs, storyboard revisions, and maximum duration.
- **Media:** Check English voice selection, pronunciation, scene/audio alignment, caption timing and phone readability, 60-second maximum, and valid MP4 output.
- **Access:** Verify that one account cannot access another's projects, assets, approvals, or Instagram connection.
- **Approval:** Unapproved or failed renders cannot enter the queue; batch approval reports ineligible items; edits do not alter a queued approved version.
- **Scheduling:** Test time zones, daylight-saving changes, empty queues, rescheduling, cancellation, missing Instagram setup, and expired credentials.
- **Reliability:** Test duplicate job delivery, crashed workers, expired leases, renderer failure, provider throttling, and retries.
- **Publishing ambiguity:** Simulate a lost response after a successful Meta publish and verify reconciliation prevents a blind duplicate.
- **User quality:** Review explanation quality, animation relevance, caption readability, pronunciation, and revision effort during development; no separate tool-selection pilot is required.

## 12. Dependencies and open technical decisions

- Select and provision background worker/render hosting and a scheduler compatible with the required posting cadence and Vercel plan limits. Remotion cloud rendering may require additional infrastructure; verify applicable licensing.
- Confirm the Meta login flow, access review, permissions, supported account type, API version, rate limits, and media requirements. Create and connect the Instagram account during implementation.
- Define specific template layouts, allowed asset libraries, exact English voice IDs, output encoding, job limits, retry thresholds, notifications, and retention periods.
- Confirm the public-fetch method and lifetime for temporary R2 URLs used by Meta, and verify behavior end to end.
- Register knowmotion.co.in when ready; the user has checked availability and price, but registration is planned rather than confirmed.

## 13. Official references

- [Gemini structured output](https://ai.google.dev/gemini-api/docs/structured-output)
- [ElevenLabs text-to-speech with timing](https://elevenlabs.io/docs/api-reference/text-to-speech/stream-with-timestamps)
- [Remotion rendering](https://www.remotion.dev/docs/render) and [Remotion Lambda](https://www.remotion.dev/docs/lambda)
- [Cloudflare R2 presigned URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/)
- [Vercel cron jobs](https://vercel.com/docs/cron-jobs) and [Vercel plan limits](https://vercel.com/docs/limits)
- [Meta Instagram API and Reels publishing](https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api)
- [MongoDB atomicity and transactions](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)
