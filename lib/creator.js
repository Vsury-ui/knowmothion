import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth, isAuthConfigured } from "./auth.js";

export async function getCreator(requestHeaders) {
  if (!isAuthConfigured()) return null;
  return getAuth().api.getSession({ headers: requestHeaders });
}

export async function requireCreator() {
  const session = await getCreator(await headers());
  if (!session) redirect("/sign-in");
  return session;
}

export function signValue(value) {
  return createHmac("sha256", process.env.BETTER_AUTH_SECRET).update(value).digest("base64url");
}

export function csrfFor(session) {
  return signValue("csrf:" + session.session.id);
}

export function validMutation(request, session) {
  const origin = request.headers.get("origin");
  const token = request.headers.get("x-csrf-token") || "";
  const expected = csrfFor(session);
  return origin === new URL(process.env.BETTER_AUTH_URL).origin &&
    /^[A-Za-z0-9_-]+$/.test(token) &&
    token.length === expected.length &&
    timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}
