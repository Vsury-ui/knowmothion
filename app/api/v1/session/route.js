import { headers } from "next/headers";
import { getAuth, isAuthConfigured } from "../../../../lib/auth.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAuthConfigured()) {
    return Response.json(
      { error: { code: "auth_not_configured", message: "Authentication needs local environment settings." } },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) {
    return Response.json(
      { error: { code: "unauthenticated", message: "Sign in is required." } },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  return Response.json(
    {
      data: {
        user: { id: session.user.id, name: session.user.name, email: session.user.email },
        session: { expiresAt: session.session.expiresAt },
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
