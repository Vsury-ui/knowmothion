// Run this file from a local mongosh session connected to the intended Atlas cluster.
// It creates only Knowmotion collections and indexes; it never drops data.
// Better Auth owns the auth document fields and indexes.

const database = db.getSiblingDB("knowmotion");
const appCollections = [
  "projects", "revisions", "voices", "videos", "assets", "jobs", "connections",
  "oauthStates", "schedules", "posts", "attempts", "notifications", "operations", "auditEvents",
];

for (const name of appCollections) {
  if (!database.getCollectionNames().includes(name)) {
    const properties = {
      _id: { bsonType: "string" },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
      schemaVersion: { bsonType: "int", minimum: 1 },
    };
    const required = ["_id", "createdAt", "updatedAt", "schemaVersion"];
    if (name !== "voices") {
      properties.ownerId = { bsonType: "string" };
      required.push("ownerId");
    }
    database.createCollection(name, {
      validator: { $jsonSchema: { bsonType: "object", required, properties } },
      validationLevel: "strict",
      validationAction: "error",
    });
  }
}

for (const name of ["user", "session", "account", "verification"]) {
  if (!database.getCollectionNames().includes(name)) database.createCollection(name);
}

const indexes = [
  ["projects", { ownerId: 1, updatedAt: -1, _id: -1 }, { name: "owner_recent_projects" }],
  ["projects", { ownerId: 1, titleKey: 1 }, { name: "owner_title_search" }],
  ["revisions", { projectId: 1, sequence: 1 }, { unique: true, name: "project_sequence_unique" }],
  ["revisions", { ownerId: 1, projectId: 1, createdAt: -1, _id: -1 }, { name: "owner_project_history" }],
  ["revisions", { requestJobId: 1 }, { unique: true, partialFilterExpression: { requestJobId: { $exists: true } }, name: "request_job_unique" }],
  ["voices", { enabled: 1, name: 1, _id: 1 }, { name: "enabled_voice_catalog" }],
  ["videos", { ownerId: 1, updatedAt: -1, _id: -1 }, { name: "owner_recent_videos" }],
  ["videos", { ownerId: 1, projectId: 1, updatedAt: -1, _id: -1 }, { name: "owner_project_videos" }],
  ["videos", { ownerId: 1, status: 1, updatedAt: -1, _id: -1 }, { name: "owner_video_status" }],
  ["assets", { objectKey: 1 }, { unique: true, name: "object_key_unique" }],
  ["assets", { ownerId: 1, projectId: 1, reuseKey: 1 }, { name: "project_asset_reuse" }],
  ["jobs", { ownerId: 1, operationKey: 1 }, { unique: true, name: "owner_operation_unique" }],
  ["jobs", { status: 1, nextAttemptAt: 1, _id: 1 }, { name: "due_jobs" }],
  ["jobs", { status: 1, leaseUntil: 1 }, { name: "job_leases" }],
  ["jobs", { ownerId: 1, createdAt: -1, _id: -1 }, { name: "owner_job_history" }],
  ["connections", { ownerId: 1, providerAccountId: 1 }, { unique: true, name: "owner_provider_account_unique" }],
  ["connections", { ownerId: 1 }, { unique: true, partialFilterExpression: { status: "connected" }, name: "one_connected_account_per_owner" }],
  ["oauthStates", { digest: 1 }, { unique: true, name: "oauth_digest_unique" }],
  ["oauthStates", { expiresAt: 1 }, { expireAfterSeconds: 0, name: "oauth_expiry_ttl" }],
  ["schedules", { ownerId: 1 }, { unique: true, name: "one_schedule_per_owner" }],
  ["schedules", { enabled: 1, nextDueAt: 1 }, { name: "enabled_schedules_due" }],
  ["posts", { connectionId: 1, scheduledAt: 1 }, { unique: true, partialFilterExpression: { active: true }, name: "active_connection_slot_unique" }],
  ["posts", { ownerId: 1, videoId: 1 }, { unique: true, partialFilterExpression: { active: true }, name: "active_owner_video_unique" }],
  ["posts", { status: 1, scheduledAt: 1, _id: 1 }, { name: "due_posts" }],
  ["posts", { ownerId: 1, scheduledAt: 1, _id: 1 }, { name: "owner_post_history" }],
  ["attempts", { postId: 1, attemptNo: 1 }, { unique: true, name: "post_attempt_unique" }],
  ["attempts", { state: 1, leaseUntil: 1 }, { name: "attempt_leases" }],
  ["attempts", { externalPostId: 1 }, { unique: true, partialFilterExpression: { externalPostId: { $exists: true } }, name: "external_post_unique" }],
  ["notifications", { ownerId: 1, eventKey: 1 }, { unique: true, name: "owner_notification_event_unique" }],
  ["notifications", { ownerId: 1, createdAt: -1, _id: -1 }, { name: "owner_notification_history" }],
  ["operations", { ownerId: 1, method: 1, path: 1, keyDigest: 1 }, { unique: true, name: "idempotent_operation_unique" }],
  ["operations", { expiresAt: 1 }, { expireAfterSeconds: 0, name: "operation_expiry_ttl" }],
  ["auditEvents", { ownerId: 1, createdAt: -1, _id: -1 }, { name: "owner_audit_history" }],
];

for (const [collection, keys, options] of indexes) database[collection].createIndex(keys, options);

printjson({ database: database.getName(), collectionCount: database.getCollectionNames().length, collections: database.getCollectionNames().sort() });
