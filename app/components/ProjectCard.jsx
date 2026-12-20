import Link from "next/link";

export default function ProjectCard({ title, subject, status, scenes, duration, edited, art = "orbit", href = "/projects" }) {
  return (
    <Link href={href} className="project-card">
      <div className={`project-art project-art-${art}`} aria-hidden="true">
        <div className="art-sun" />
        <div className="art-cloud"><i /><i /><i /></div>
        <div className="art-path" />
        <div className="art-water" />
        <span className="art-label">{title === "The water cycle" ? "H₂O" : "KN"}</span>
      </div>
      <div className="project-card-content">
        <div className="project-card-meta"><span>{subject}</span><span className={`status-pill status-${status.toLowerCase().replaceAll(" ", "-")}`}>{status}</span></div>
        <h3>{title}</h3>
        <p>{scenes} scenes <span>·</span> {duration}</p>
        <div className="project-card-footer"><span>Edited {edited}</span><span className="card-arrow">↗</span></div>
      </div>
    </Link>
  );
}
