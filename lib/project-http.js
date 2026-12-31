import "server-only";
import { randomUUID } from "node:crypto";
import { getCreator, validMutation } from "./creator.js";
import { ProjectError } from "./projects.js";

const headers = { "Cache-Control": "no-store" };
export function json(body, status = 200) { return Response.json(body, { status, headers }); }

export function errorResponse(error) {
  const known = error instanceof ProjectError;
  return json({
    code: known ? error.code : "INTERNAL_ERROR",
    message: known ? error.message : "The project service could not complete the request.",
    retryable: !known,
    requestId: "req_" + randomUUID(),
  }, known ? error.status : 500);
}

export async function authorize(request, mutation = false) {
  const creator = await getCreator(request.headers);
  if (!creator) throw new ProjectError(401, "UNAUTHENTICATED", "Sign in is required.");
  if (mutation && !validMutation(request, creator)) {
    throw new ProjectError(403, "INVALID_CSRF", "Refresh the page and try again.");
  }
  return creator.user.id;
}

export function operationKey(request) {
  const key = request.headers.get("idempotency-key");
  if (!key || key.length > 200 || !/^[\x21-\x7e]+$/.test(key)) {
    throw new ProjectError(400, "INVALID_REQUEST", "A valid request key is required.");
  }
  return key;
}

export async function parseBody(request, schema) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new ProjectError(415, "UNSUPPORTED_MEDIA_TYPE", "Send JSON for this request.");
  }
  if (Number(request.headers.get("content-length")) > 131072) {
    throw new ProjectError(413, "PAYLOAD_TOO_LARGE", "The request is too large.");
  }
  const raw = await request.text();
  if (Buffer.byteLength(raw) > 131072) throw new ProjectError(413, "PAYLOAD_TOO_LARGE", "The request is too large.");
  let value;
  try { value = JSON.parse(raw); } catch { throw new ProjectError(400, "INVALID_REQUEST", "Invalid JSON."); }
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new ProjectError(422, "INVALID_PROJECT", "Check the project fields and try again.");
  return parsed.data;
}
