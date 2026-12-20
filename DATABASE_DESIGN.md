# Knowmotion MongoDB design • V1 proposal

[API contract](API_DESIGN.md) · [OpenAPI schemas](openapi.json) · [Pipeline design](PIPELINE_TECHNICAL_DESIGN.md) · [PRD](PRD.md)

## Boundaries and conventions

MongoDB holds creator state, immutable version metadata, job leases and publication history. Private R2 holds source files, timing tracks, audio, renders and thumbnails. The browser receives opaque resource IDs. Better Auth owns its user, session, identity and verification records. Use its stable user ID as ownerId. Verify adapter field mappings and indexes during integration. Authentication collections are managed by Better Auth's MongoDB adapter; application code may read session/user through the auth API but must not write its internal token or password fields directly.

Each application document has _id (opaque string), ownerId (string), createdAt and updatedAt (BSON Date), and schemaVersion (positive integer). The global voice catalog omits ownerId. Map _id to id and serialize dates in UTC. A question mark marks an optional field. IDs below are strings, counters are integers, flags are booleans and all fields ending At are dates. Use MongoDB validators for types, required properties, lengths and enums, plus service checks for references, eligibility and tenant boundaries. The linked OpenAPI component schemas define embedded Brief, Story, Scene and Error fields. Keep raw provider payloads out of creator records.

Authentication data is not owned by the dashboard collections. The [Better Auth MongoDB adapter](https://better-auth.com/docs/adapters/mongo) models use their own schema and indexes. Treat the following as an integration map, not a replacement schema; validate exact model and field names against the pinned Better Auth adapter version.

| Better Auth model | Auth-owned data and application rule |
|---|---|
| `user` | Stable `id`, `name`, unique `email`, `emailVerified`, optional `image`, `createdAt`, `updatedAt`. This ID is `ownerId` in application collections. V1 has one creator owner per user; no team, workspace or admin-role model is specified. Confirm email case/normalization behavior at integration. |
| `session` | `id`, `userId`, unique opaque `token`, `expiresAt`, `createdAt`, `updatedAt`, optional IP/user-agent metadata. Issue the browser session as the Secure, HttpOnly, SameSite=Lax `km.session_token` cookie. Never place session tokens in application JSON, logs, or the Stitch-visible UI. Revoke the current session at sign-out; revoke all sessions after password reset. |
| `account` | `id`, `userId`, `providerId`, `accountId`, provider tokens where required, and credential password hash for email/password accounts. Google credentials are only for identity sign-in. Encrypt any provider tokens at rest according to the auth adapter's supported configuration; never write a raw password or OAuth secret here. |
| `verification` | Better Auth-managed identifier, one-time verification/reset value and expiry timestamps. Used by password recovery and any enabled email-verification policy. Treat values as secrets, use one-time/expiry semantics, and never include reset tokens in logs or ordinary API responses. |

```mermaid
erDiagram
 USER ||--o{ PROJECT : owns
 PROJECT ||--o{ REVISION : contains
 REVISION ||--o{ VIDEO : produces
 PROJECT ||--o{ JOB : runs
 VIDEO ||--o{ ASSET : references
 VIDEO ||--o{ POST : schedules
 CONNECTION ||--o{ POST : targets
 SCHEDULE ||--o{ POST : reserves
 POST ||--o{ ATTEMPT : records
```

## Collection dictionary

| Collection | Additional fields and constraints |
|---|---|
| Better Auth `user` | Adapter-managed identity described above. Application records reference its `id`; account lifecycle policy and adapter schema remain auth-owned. |
| Better Auth `session` | Adapter-managed session described above. Session lookup and revocation go through Better Auth, not application queries. |
| Better Auth `account` | Adapter-managed provider identity and credential record. Password hashing and provider-account linking remain Better Auth responsibilities. |
| Better Auth `verification` | Adapter-managed expiring one-time values for password reset and optional email verification. |
| projects | title string ≤100, titleKey normalized string, brief Brief, version integer starts at 1, draftId? revision ID. Increment version on brief or head changes. |
| revisions | projectId, parentId?, sequence positive integer, kind generated/manual/change/restore, story Story, briefSnapshot Brief, instruction? string ≤2000, model? string, requestJobId?. Immutable including the visual plan and narration. |
| voices | name and accent strings, providerRef string, language en, enabled boolean, model string. Provider identifiers stay server-side. |
| videos | projectId, revisionId, voiceId, status rendering/ready/approved/failed, renderConfig object with voice settings, renderer version and template version, assetId?, checksum? SHA-256 hex, durationMs? integer 1–60000, approvedBy?, approvedAt?, approvedChecksum?. Media fields freeze at ready. |
| assets | projectId, videoId?, kind source/audio/alignment/captions/thumbnail/mp4, objectKey string, mime string, bytes integer, checksum string, state staging/verified/deleting, reuseKey? string. Shared inputs can be referenced by multiple jobs. |
| jobs | projectId, kind ideas/storyboard/revision/render, status queued/running/succeeded/failed, operationKey string, input object with expected project version, base revision, brief snapshot and applicable instruction or frozen render settings, progress integer 0–100, stage string, attempts integer, nextAttemptAt, leaseUntil?, leaseOwner?, fence integer, retryOf?, checkpoints array of stage and asset IDs, result? object matching Job result fields, error? Error. |
| connections | providerAccountId string, accountName string, status connected/expired/revoked/disconnected, scopes string array, secretRef? string, expiresAt?, generation integer. Pin posts to an account identity. |
| oauthStates | digest string, sessionDigest string, expiresAt, consumedAt?, fixed return route string. Consume atomically while unexpired. |
| schedules | version integer, enabled boolean, zone string, localTime HH:mm, weekdays unique integer array 1–7, nextDueAt?. One rule per creator in V1. |
| posts | connectionId, scheduleId, scheduleVersion integer, videoId, assetChecksum string, version integer, scheduledAt, zoneSnapshot string, status scheduled/publishing/published/failed/cancelled/reconciliation_required, active boolean, publishedAt?, externalPostId?, error? Error. |
| attempts | postId, attemptNo integer, state claimed/container_created/submitted/confirmed/rejected/unknown, leaseUntil, fence integer, containerId?, externalPostId?, submittedAt?, error? Error. Retain prior attempts on retry. |
| notifications | kind string, message string ≤300, resourceId?, eventKey string, read boolean. Empty slot events identify the schedule and UTC occurrence. |
| operations | method and path strings, keyDigest and bodyDigest strings, state running/completed, leaseUntil?, results array of at most 50 indexed outcomes, responseStatus? integer, responseRef? or bounded response snapshot, expiresAt?. |
| auditEvents | actorId, action string, resourceId, requestId, previousState? and nextState? strings, videoId?, checksum?. Append only for approval, queue changes, connection changes and publishing decisions. |

## Index plan

Indexes list keys in order. U means unique. Descending order is indicated by a minus. All other fields ascend. Include owner filters on every creator lookup, even with globally unique IDs.

| Collection | Keys and purpose |
|---|---|
| Better Auth user | Adapter-created unique email index and model-required indexes. Confirm normalization/collation and index names at startup against the pinned adapter. |
| Better Auth session | Adapter-created unique token index and userId lookup index; expiry is enforced by Better Auth and application checks. Do not add a second competing TTL policy without confirming adapter behavior. |
| Better Auth account / verification | Adapter-created user/provider lookup indexes and verification identifier/expiry indexes as required by the pinned Better Auth version. |
| projects | ownerId, -updatedAt, -_id for recent projects. ownerId, titleKey for prefix search with bounded sort. |
| revisions | U(projectId, sequence), ownerId, projectId, -createdAt, -_id for history. U(requestJobId) only when present. |
| videos | ownerId, -updatedAt, -_id and ownerId, projectId, -updatedAt, -_id. Add ownerId, status, -updatedAt, -_id for approval lists. |
| voices / assets | voices(enabled, name, _id). Assets U(objectKey) and (ownerId, projectId, reuseKey). |
| jobs | U(ownerId, operationKey), (status, nextAttemptAt, _id), (status, leaseUntil), (ownerId, -createdAt, -_id). |
| connections / schedules | U(ownerId, providerAccountId), partial U(ownerId) for connected records. Schedules U(ownerId) and (enabled, nextDueAt). |
| posts | Partial U(connectionId, scheduledAt) and U(ownerId, videoId) where active=true. Also (status, scheduledAt, _id) and (ownerId, scheduledAt, _id). |
| attempts | U(postId, attemptNo), (state, leaseUntil), partial U(externalPostId) when present. |
| notifications / auditEvents | U(ownerId, eventKey) on notifications. Both use (ownerId, -createdAt, -_id). |
| operations / oauthStates | U(ownerId, method, path, keyDigest) on operations and U(digest) on states. Separate TTL indexes on expiresAt with zero delay. Check expiry in application code as well. |

## Atomic writes and failure recovery

Use a transaction-capable deployment. Keep external requests outside transactions. Retry transient transaction failures with bounded backoff. Re-read committed operation records after uncertain commits.

1. **Edit or AI completion.** Match project by owner, id, expected version and current draft ID. Insert the immutable revision, advance the project head, increment version and finish the job together. A stale worker records a conflict without moving the head. Conversation context follows parents within that project.
2. **Render.** Verify the revision belongs to the project. Insert a rendering video and queued job with a frozen configuration in one transaction. Claim due jobs with a conditional update and increment fence. Only the current lease holder and fence may commit checkpoints. Reuse audio only on a match of owner, text, voice, model, settings and timing format. Upload to a unique staging key, verify checksum, duration and streams, then atomically mark the asset verified and video ready. Sweep orphan staging objects after a grace period.
3. **Approve.** Check a verified ready asset and bind approvedChecksum to checksum, approvedBy to owner and approvedAt to server time. Record the audit event in the same transaction. A new edit never reuses the approval.
4. **Batch.** Acquire an operation record. For each input commit approval and its item checkpoint. Attempt reservation with the active unique indexes and save the resulting post ID with the checkpoint in one transaction. On a slot collision retry another eligible slot. If setup is missing retain approval. Resume incomplete checkpoints without approving or scheduling twice.
5. **Dispatch.** Store active=true for scheduled, publishing and uncertain posts. Match scheduled status and version for move, cancel, replacement or worker claim. Increment version on each change. Recheck connection, schedule, ownership, approval and checksum before submission. Persist the attempt before the provider call. On lost response keep the reservation active and reconcile. Never blindly reclaim a submitted attempt. Confirmation stores external ID and publishedAt, releases the reservation and records an event. A definite failure releases it and permits explicit retry. Empty slots create one deduplicated notice. Advance the schedule cursor transactionally with the slot decision.
6. **Disconnect.** Disable the credential reference and invalidate pending authorization. Block new claims and flag pending posts for review. Reconcile already submitted attempts before any further action. A different account requires new reservations.

## Example persisted state

The following projection shows why changing the draft does not affect a queued video. Common timestamps and audit fields are omitted.

```json
{
  "project":{"_id":"p1","ownerId":"u1","version":4,"draftId":"r3"},
  "video":{"_id":"v1","ownerId":"u1","projectId":"p1","revisionId":"r2","status":"approved","assetId":"a1"},
  "post":{"_id":"q1","ownerId":"u1","videoId":"v1","version":1,"status":"scheduled","active":true,"scheduledAt":"2027-01-11T03:30:00Z"}
}
```

## Lifecycle, migration and verification

The initial empty Atlas database is provisioned by [`scripts/bootstrap-knowmotion.mongosh.js`](scripts/bootstrap-knowmotion.mongosh.js). It creates the application collections and planned indexes, plus strict validators for shared document metadata. It also creates empty Better Auth `user`, `session`, `account` and `verification` collection namespaces. Better Auth owns their document schema and indexes; the adapter adds its indexes when the auth instance starts. Add and validate collection-specific application field rules alongside their models before writing application records.

Keep media private. Use separate service permissions for rendering and publication. Redact source text, prompts, cookies, credentials and signed links from logs. Keep tokens in a restricted secret store. Proposed defaults are ten minutes for OAuth state and 24 hours for completed replay records. Do not expire running operations or unresolved attempts. Confirm retention for drafts, published records, backups and audit history before launch.

Password-reset tokens and session credentials are auth-owned secrets, separate from the dashboard's `operations` idempotency records and Instagram `oauthStates`. Request-reset responses must not disclose whether an email exists. Expire and consume reset values through Better Auth. Confirm the deployed adapter's session expiry/revocation behavior and transactional guarantees before enabling reset flows.

On deletion, stop new work, cancel eligible reservations, reconcile in-flight publication, revoke access and remove unreferenced objects before removing metadata. Do not automatically remove external posts. Back up database and media with matching recovery checkpoints. Practice restoring to an isolated environment with dispatch disabled, verify object checksums and reconcile external IDs before enabling workers. Recovery time and data loss targets remain open.

Roll out schema changes additively. Deploy compatible readers, backfill by ID in resumable batches, check duplicate keys before creating unique indexes, then enable stricter validation. Keep old fields through the rollback window. Import local drafts only after choosing an owner and validating scene data. Never import example approvals or credentials.

Before launch test two competing edits, duplicate batch delivery, worker death after upload, simultaneous cancellation and claim, lost publication response, stale OAuth state, time-zone gaps and overlaps, owner isolation, and recovery of an approved asset from backup. Inspect query plans for the project list, due jobs and due posts at expected volume. Confirm working-set size, storage growth and retry rates with pilot traffic before selecting capacity.
