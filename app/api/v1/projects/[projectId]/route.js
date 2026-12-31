import { authorize, errorResponse, json, operationKey, parseBody } from "../../../../../lib/project-http.js";
import { getProject, updateProject, updateProjectSchema } from "../../../../../lib/projects.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  try {
    const owner = await authorize(request);
    const { projectId } = await params;
    return json(await getProject(owner, projectId));
  } catch (error) { return errorResponse(error); }
}

export async function PATCH(request, { params }) {
  try {
    const owner = await authorize(request, true);
    const { projectId } = await params;
    const key = operationKey(request);
    const body = await parseBody(request, updateProjectSchema);
    const result = await updateProject(owner, projectId, key, body);
    return json(result.body, result.status);
  } catch (error) { return errorResponse(error); }
}
