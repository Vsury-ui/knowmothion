import { z } from "zod";
import { authorize, errorResponse, json, operationKey, parseBody } from "../../../../lib/project-http.js";
import { createProject, listProjects, newProjectSchema, ProjectError } from "../../../../lib/projects.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const querySchema = z.strictObject({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().min(1).max(100).optional(),
  cursor: z.string().min(1).max(512).optional(),
});

export async function GET(request) {
  try {
    const owner = await authorize(request);
    const params = new URL(request.url).searchParams;
    if (new Set(params.keys()).size !== [...params.keys()].length) throw new ProjectError(400, "INVALID_REQUEST", "Duplicate query parameters.");
    const query = querySchema.safeParse(Object.fromEntries(params));
    if (!query.success) throw new ProjectError(400, "INVALID_REQUEST", "Invalid project query.");
    return json(await listProjects(owner, query.data));
  } catch (error) { return errorResponse(error); }
}

export async function POST(request) {
  try {
    const owner = await authorize(request, true);
    const key = operationKey(request);
    const body = await parseBody(request, newProjectSchema);
    const result = await createProject(owner, key, body);
    return json(result.body, result.status);
  } catch (error) { return errorResponse(error); }
}
