import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "../../components/AppShell";
import ProjectForm from "../../components/ProjectForm";
import { requireCreator, csrfFor } from "../../../lib/creator.js";
import { getProject, ProjectError } from "../../../lib/projects.js";

export const dynamic = "force-dynamic";
export default async function ProjectPage({ params }) {
  const creator = await requireCreator();
  const { projectId } = await params;
  let project;
  try { project = await getProject(creator.user.id, projectId); }
  catch (error) { if (error instanceof ProjectError && error.status === 404) notFound(); throw error; }
  return <AppShell active="Projects" userName={creator.user.name}><section className="library-page form-page">
    <Link href="/projects" className="text-link">Back to projects</Link>
    <div className="welcome-row"><div><div className="eyebrow">PROJECT BRIEF · VERSION {project.version}</div><h1>{project.title}<span className="title-period">.</span></h1><p className="welcome-subtitle">Review and edit your saved lesson brief.</p></div></div>
    <ProjectForm key={project.version} csrf={csrfFor(creator)} project={project} />
  </section></AppShell>;
}
