import { toNextJsHandler } from "better-auth/next-js";
import { getAuth, isAuthConfigured } from "../../../../lib/auth.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function setupRequired() {
  return Response.json(
    { error: { code: "auth_not_configured", message: "Authentication needs local environment settings before it can accept requests." } },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}

async function handle(request) {
  if (!isAuthConfigured()) return setupRequired();
  const handlers = toNextJsHandler(getAuth());
  const handler = handlers[request.method];
  return handler ? handler(request) : new Response(null, { status: 405 });
}

export const GET = handle;
export const POST = handle;
