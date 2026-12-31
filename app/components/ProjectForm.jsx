"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function ProjectForm({ csrf, project }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const request = useRef(null);
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const brief = {
      topic: String(form.get("topic")).trim(),
      audience: String(form.get("audience")).trim(),
      tone: String(form.get("tone")).trim(),
      seconds: Number(form.get("seconds")),
    };
    const source = String(form.get("source") || "").trim();
    if (source) brief.source = source;
    const body = JSON.stringify({ title: String(form.get("title")).trim(), brief, ...(project ? { version: project.version } : {}) });
    if (!request.current || request.current.body !== body) request.current = { body, key: crypto.randomUUID() };
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(project ? "/api/v1/projects/" + project.id : "/api/v1/projects", {
        method: project ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf, "Idempotency-Key": request.current.key },
        body,
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || "Could not save the project.");
        return;
      }
      request.current = null;
      if (project) { setMessage("Project saved."); router.refresh(); }
      else { router.push("/projects/" + data.id); router.refresh(); }
    } catch { setMessage("The connection was interrupted. Try again to safely retry the same request."); }
    finally { setPending(false); }
  }
  return (
    <form className="project-form" onSubmit={submit}>
      <label>Project title<input name="title" defaultValue={project?.title || ""} maxLength={100} placeholder="For example, How rain forms" required /></label>
      <label>Lesson topic<textarea name="topic" defaultValue={project?.brief.topic || ""} maxLength={1000} rows={3} placeholder="What should the viewer learn?" required /></label>
      <div className="project-form-row">
        <label>Audience<input name="audience" defaultValue={project?.brief.audience || ""} maxLength={100} placeholder="For example, middle school students" required /></label>
        <label>Tone<input name="tone" defaultValue={project?.brief.tone || "Friendly"} maxLength={100} required /></label>
      </div>
      <label>Target length in seconds<input name="seconds" type="number" min={1} max={60} step={1} defaultValue={project?.brief.seconds || 45} required /></label>
      <label>Source notes <span className="optional">(optional)</span><textarea name="source" defaultValue={project?.brief.source || ""} maxLength={10000} rows={4} placeholder="Add reference text for the lesson" /></label>
      <div className="form-actions"><button className="button button-primary" disabled={pending} type="submit">{pending ? "Saving…" : project ? "Save changes" : "Create project"}</button></div>
      {message && <p className="form-message" role="status">{message}</p>}
    </form>
  );
}
