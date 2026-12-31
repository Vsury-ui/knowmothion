import "server-only";
import { randomUUID, createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { getMongoClient, getMongoDatabase } from "./mongodb.js";
import { signValue } from "./creator.js";

const text = (max) => z.string().trim().min(1).max(max);
const briefSchema = z.strictObject({
  topic: text(1000), audience: text(100), tone: text(100),
  seconds: z.number().int().min(1).max(60), source: text(10000).optional(),
});
export const newProjectSchema = z.strictObject({ title: text(100), brief: briefSchema });
export const updateProjectSchema = newProjectSchema.extend({ version: z.number().int().min(0) });

export class ProjectError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}

const digest = (value) => createHash("sha256").update(value).digest("hex");
const titleKey = (value) => value.normalize("NFKC").toLocaleLowerCase("en-US");
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const collection = () => getMongoDatabase().collection("projects");

function serialize(doc) {
  return { id: doc._id, title: doc.title, brief: doc.brief, version: doc.version,
    updatedAt: doc.updatedAt.toISOString(), ...(doc.draftId ? { draftId: doc.draftId } : {}) };
}

function cursorFor(owner, search, doc) {
  const payload = Buffer.from(JSON.stringify([owner, search, doc.updatedAt.toISOString(), doc._id])).toString("base64url");
  return payload + "." + signValue("cursor:" + payload);
}

function readCursor(cursor, owner, search) {
  try {
    const [payload, signature, extra] = cursor.split(".");
    const expected = signValue("cursor:" + payload);
    if (extra || !signature || signature.length !== expected.length ||
      !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) throw Error();
    const [cursorOwner, cursorSearch, date, id] = JSON.parse(Buffer.from(payload, "base64url").toString());
    const updatedAt = new Date(date);
    if (cursorOwner !== owner || cursorSearch !== search || !Number.isFinite(updatedAt.getTime()) ||
      typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,64}$/.test(id)) throw Error();
    return { updatedAt, id };
  } catch { throw new ProjectError(400, "INVALID_CURSOR", "The page cursor is invalid. Start from the first page."); }
}

export async function listProjects(owner, { limit = 20, search = "", cursor } = {}) {
  search = titleKey(search.trim());
  const filter = { ownerId: owner };
  if (search) filter.titleKey = { $regex: "^" + escapeRegex(search) };
  if (cursor) {
    const last = readCursor(cursor, owner, search);
    filter.$or = [{ updatedAt: { $lt: last.updatedAt } }, { updatedAt: last.updatedAt, _id: { $lt: last.id } }];
  }
  const docs = await collection().find(filter).sort({ updatedAt: -1, _id: -1 }).limit(limit + 1).toArray();
  const more = docs.length > limit;
  if (more) docs.pop();
  return { items: docs.map(serialize), ...(more ? { nextCursor: cursorFor(owner, search, docs.at(-1)) } : {}) };
}

export async function getProject(owner, id) {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) throw new ProjectError(404, "NOT_FOUND", "Project not found.");
  const doc = await collection().findOne({ _id: id, ownerId: owner });
  if (!doc) throw new ProjectError(404, "NOT_FOUND", "Project not found.");
  return serialize(doc);
}

// Store the response and mutation in one transaction so retries cannot create duplicates.
async function withOperation(owner, method, path, key, body, action) {
  const operations = getMongoDatabase().collection("operations");
  const identity = { ownerId: owner, method, path, keyDigest: digest(key) };
  const bodyDigest = digest(JSON.stringify(body));
  function replay(op) {
    if (op.bodyDigest !== bodyDigest) throw new ProjectError(409, "IDEMPOTENCY_CONFLICT", "This request key was already used with different data.");
    if (op.state !== "completed") throw new ProjectError(409, "OPERATION_PENDING", "This request is still being processed.");
    return { status: op.responseStatus, body: op.response };
  }
  const existing = await operations.findOne(identity);
  if (existing) return replay(existing);
  const session = getMongoClient().startSession();
  try {
    return await session.withTransaction(async () => {
      const prior = await operations.findOne(identity, { session });
      if (prior) return replay(prior);
      const now = new Date();
      const operationId = "o_" + randomUUID();
      await operations.insertOne({ _id: operationId, ...identity, bodyDigest, state: "running",
        createdAt: now, updatedAt: now, schemaVersion: 1 }, { session });
      const result = await action(session, now);
      await operations.updateOne({ _id: operationId, ownerId: owner }, { $set: {
        state: "completed", responseStatus: result.status, response: result.body,
        updatedAt: now, expiresAt: new Date(now.getTime() + 86400000),
      } }, { session });
      return result;
    });
  } catch (error) {
    if (error.code === 11000) {
      const prior = await operations.findOne(identity);
      if (prior) return replay(prior);
    }
    throw error;
  } finally { await session.endSession(); }
}

export function createProject(owner, key, input) {
  return withOperation(owner, "POST", "/projects", key, input, async (session, now) => {
    const doc = { _id: "p_" + randomUUID(), ownerId: owner, title: input.title,
      titleKey: titleKey(input.title), brief: input.brief, version: 1,
      createdAt: now, updatedAt: now, schemaVersion: 1 };
    await collection().insertOne(doc, { session });
    return { status: 201, body: serialize(doc) };
  });
}

export function updateProject(owner, id, key, input) {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) throw new ProjectError(404, "NOT_FOUND", "Project not found.");
  return withOperation(owner, "PATCH", "/projects/" + id, key, input, async (session, now) => {
    const filter = { _id: id, ownerId: owner };
    const existing = await collection().findOne(filter, { session });
    if (!existing) throw new ProjectError(404, "NOT_FOUND", "Project not found.");
    if (existing.version !== input.version) throw new ProjectError(409, "STALE_VERSION", "Reload the latest project before saving.");
    const changes = { title: input.title, titleKey: titleKey(input.title), brief: input.brief, updatedAt: now };
    const result = await collection().findOneAndUpdate({ ...filter, version: input.version },
      { $set: changes, $inc: { version: 1 } }, { session, returnDocument: "after" });
    if (!result) throw new ProjectError(409, "STALE_VERSION", "Reload the latest project before saving.");
    return { status: 200, body: serialize(result) };
  });
}
