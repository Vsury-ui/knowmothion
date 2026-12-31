import Link from "next/link";
import AppShell from "../components/AppShell";
import ProjectForm from "../components/ProjectForm";
import { requireCreator, csrfFor } from "../../lib/creator.js";

export const dynamic = "force-dynamic";
export default async function CreateVideoPage() {
  const creator = await requireCreator();
  return <AppShell active="Projects" userName={creator.user.name}><section className="library-page form-page">
    <Link href="/projects" className="text-link">Back to projects</Link>
    <div className="welcome-row"><div><div className="eyebrow">START WITH AN IDEA</div><h1>Create a project<span className="title-period">.</span></h1><p className="welcome-subtitle">Save a lesson brief for your next video.</p></div></div>
    <ProjectForm csrf={csrfFor(creator)} />
  </section></AppShell>;
}
