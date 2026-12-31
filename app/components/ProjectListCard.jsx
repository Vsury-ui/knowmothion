import Link from "next/link";
import Icon from "./Icon";

export default function ProjectListCard({ project }) {
  return (
    <Link className="library-card" href={"/projects/" + project.id}>
      <div className="library-card-top"><span className="status-pill status-draft">{project.draftId ? "Storyboard draft" : "Project brief"}</span><Icon name="arrow" size={18} /></div>
      <h2>{project.title}</h2>
      <p>{project.brief.topic}</p>
      <div className="library-card-meta"><span>{project.brief.audience}</span><span>{project.brief.seconds} sec</span><span>Updated {new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(project.updatedAt))}</span></div>
    </Link>
  );
}
