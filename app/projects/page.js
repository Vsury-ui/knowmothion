import Link from "next/link";
import AppShell from "../components/AppShell";
import Icon from "../components/Icon";
import ProjectListCard from "../components/ProjectListCard";
import { requireCreator } from "../../lib/creator.js";
import { listProjects, ProjectError } from "../../lib/projects.js";

export const dynamic = "force-dynamic";

export default async function ProjectsPage({ searchParams }) {
  const creator = await requireCreator();
  const query = await searchParams;
  const search = typeof query.search === "string" ? query.search.trim().slice(0, 100) : "";
  const cursor = typeof query.cursor === "string" ? query.cursor : undefined;
  let page, error;
  try { page = await listProjects(creator.user.id, { search, cursor }); }
  catch (e) { if (e instanceof ProjectError) error = e.message; else throw e; }
  const next = new URLSearchParams();
  if (search) next.set("search", search);
  if (page?.nextCursor) next.set("cursor", page.nextCursor);
  return (
    <AppShell active="Projects" userName={creator.user.name}>
      <section className="library-page">
        <div className="welcome-row"><div><div className="eyebrow">YOUR LIBRARY</div><h1>Projects<span className="title-period">.</span></h1><p className="welcome-subtitle">Your lesson briefs and storyboard drafts.</p></div>
          <Link href="/create" className="button button-primary"><Icon name="plus" size={17} /> Create a video</Link></div>
        <form className="library-search" action="/projects"><label htmlFor="project-search">Search by title</label><div><input id="project-search" name="search" defaultValue={search} maxLength={100} placeholder="Search projects" /><button className="button button-secondary">Search</button>{search && <Link className="text-link" href="/projects">Clear</Link>}</div></form>
        {error ? <p role="alert">{error} <Link className="text-link" href="/projects">First page</Link></p> :
          page.items.length ? <div className="library-grid">{page.items.map(project => <ProjectListCard key={project.id} project={project} />)}</div> :
          <div className="library-empty"><h2>{search ? "No matching projects" : "Your library is empty"}</h2><p>{search ? "Try another title prefix." : "Start with a lesson brief to create your first project."}</p>{!search && <Link className="button button-primary" href="/create">Create a project</Link>}</div>}
        {page?.nextCursor && <Link className="button button-secondary" href={"/projects?" + next.toString()}>Next page <Icon name="arrow" size={16} /></Link>}
      </section>
    </AppShell>
  );
}
