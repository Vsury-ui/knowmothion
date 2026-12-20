import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AppShell from "./components/AppShell";
import Icon from "./components/Icon";
import ProjectCard from "./components/ProjectCard";
import { getAuth, isAuthConfigured } from "../lib/auth.js";

export const dynamic = "force-dynamic";

const recent = [
  { title: "Photosynthesis basics", subject: "Life science", status: "Published", scenes: 3, duration: "36 sec", edited: "yesterday", art: "leaf" },
  { title: "Plate tectonics and faults", subject: "Earth science", status: "Draft", scenes: 5, duration: "50 sec", edited: "3 days ago", art: "tectonic" },
  { title: "How vaccines train immunity", subject: "Life science", status: "Published", scenes: 4, duration: "44 sec", edited: "Dec 14", art: "cell" },
];

function WaterCycleArt() {
  return (
    <svg className="water-cycle-art" viewBox="0 0 700 270" role="img" aria-label="Diagram of the water cycle connecting sun, cloud, rain, and ocean">
      <defs><linearGradient id="water-line" x1="100" x2="630" y1="190" y2="60" gradientUnits="userSpaceOnUse"><stop stopColor="#2F80ED" /><stop offset="1" stopColor="#92DCCD" /></linearGradient></defs>
      <path d="M72 194 C148 214 172 65 266 80 S389 180 463 119 550 43 632 64" fill="none" stroke="url(#water-line)" strokeWidth="3" strokeLinecap="round" />
      <path d="M72 194 C148 214 172 65 266 80 S389 180 463 119 550 43 632 64" fill="none" stroke="#2F80ED" strokeWidth="1" strokeDasharray="2 10" strokeLinecap="round" />
      <circle cx="72" cy="194" r="17" fill="#FFF2CF" /><circle cx="72" cy="194" r="6" fill="#F2B84B" />
      <path d="M246 87c0-12 10-22 22-22 8-17 32-20 44-4 15-4 28 8 28 23 0 13-10 23-24 23h-48c-12 0-22-9-22-20Z" fill="#fff" stroke="#C9D8E5" strokeWidth="2" />
      <path d="m445 128-8 15m30-18-8 15m30-20-8 15" stroke="#2F80ED" strokeWidth="3" strokeLinecap="round" />
      <path d="M544 61c0-12 10-22 22-22 8-17 32-20 44-4 15-4 28 8 28 23 0 13-10 23-24 23h-48c-12 0-22-9-22-20Z" fill="#fff" stroke="#C9D8E5" strokeWidth="2" />
      <path d="M0 233c52-18 90-18 142 0s92 18 145 0 92-18 145 0 92 18 145 0 82-18 123 0v37H0z" fill="#E8F3FA" />
      <path d="M0 239c52-18 90-18 142 0s92 18 145 0 92-18 145 0 92 18 145 0 82-18 123 0" fill="none" stroke="#8FC6E4" strokeWidth="2" />
      <text x="48" y="233" fill="#5B6F88" fontSize="11" fontFamily="DM Sans, sans-serif">EVAPORATION</text>
      <text x="253" y="132" fill="#5B6F88" fontSize="11" fontFamily="DM Sans, sans-serif">CONDENSATION</text>
      <text x="431" y="166" fill="#5B6F88" fontSize="11" fontFamily="DM Sans, sans-serif">PRECIPITATION</text>
      <text x="574" y="107" fill="#5B6F88" fontSize="11" fontFamily="DM Sans, sans-serif">COLLECTION</text>
    </svg>
  );
}

function WeeklySummary() {
  const days = [{ day: "M", done: true }, { day: "T", done: true }, { day: "W", done: true }, { day: "T", done: true }, { day: "F", done: false }];
  return <div className="week-dots">{days.map((item, index) => <div className="week-day" key={`${item.day}-${index}`}><span className={`week-check${item.done ? " done" : ""}`}>{item.done && <Icon name="check" size={13} />}</span><small>{item.day}</small></div>)}</div>;
}

export default async function HomePage() {
  if (!isAuthConfigured()) redirect("/sign-in?setup=missing");
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  const userName = session.user.name || session.user.email.split("@")[0];

  return (
    <AppShell active="Home" userName={userName}>
      <div className="home-layout">
        <section className="home-content">
          <div className="welcome-row">
            <div><div className="eyebrow">YOUR STUDIO</div><h1>Welcome, {userName}<span className="title-period">.</span></h1><p className="welcome-subtitle">A clear idea can become a great lesson today.</p></div>
            <Link href="/create" className="button button-primary"><Icon name="plus" size={17} /> Create a video</Link>
          </div>

          <section className="featured-card" aria-labelledby="featured-title">
            <div className="featured-topline"><div><span className="status-pill status-draft">Draft</span><span className="featured-dot">·</span><span className="muted">4 scenes</span><span className="featured-dot">·</span><span className="muted">Est. 42 sec</span></div><button className="icon-button" aria-label="More water cycle options"><Icon name="more" /></button></div>
            <div className="featured-grid">
              <div className="featured-copy"><span className="eyebrow">EARTH SCIENCE · EDITED 2H AGO</span><h2 id="featured-title">The water<br />cycle</h2><p>From warm oceans to clouds and rain, follow the path water takes around our planet.</p><div className="featured-actions"><Link href="/storyboard/the-water-cycle" className="button button-primary">Continue storyboard <Icon name="arrow" size={16} /></Link><Link className="text-link" href="/projects">View project details</Link></div></div>
              <div className="featured-art"><div className="diagram-label"><span className="diagram-node" /> LESSON PATH <span className="diagram-count">01 — 04</span></div><WaterCycleArt /><div className="diagram-footer"><span>Sun <b>→</b> Cloud <b>→</b> Rain <b>→</b> Ocean</span><span className="diagram-ready"><i /> Storyboard draft</span></div></div>
            </div>
            <div className="storyboard-progress"><div className="progress-label"><span>Storyboard progress</span><strong>3 <span>/ 4 scenes</span></strong></div><div className="progress-track"><span /></div></div>
          </section>

          <section className="recent-section">
            <div className="section-heading"><div><span className="eyebrow">KEEP THE IDEAS MOVING</span><h2>Recent projects</h2></div><Link className="text-link view-all" href="/projects">View all projects <Icon name="arrow" size={15} /></Link></div>
            <div className="project-grid">{recent.map((project) => <ProjectCard key={project.title} {...project} />)}</div>
          </section>
        </section>

        <aside className="home-rail" aria-label="Publishing overview">
          <section className="rail-card upcoming-card">
            <div className="rail-card-heading"><div><span className="eyebrow">UP NEXT</span><h2>Publishing next</h2></div><span className="count-badge">1</span></div>
            <div className="connection-row"><span className="connection-symbol">◎</span><div><strong>Instagram</strong><small>@asha.science.studio</small></div><span className="connected-tag"><i /> Connected</span></div>
            <div className="upcoming-video"><span className="eyebrow">SCHEDULED EXPLAINER</span><h3>Cell division:<br />Mitosis</h3><div className="upcoming-meta"><span>3 scenes · 38 sec</span><span>Tomorrow, 8:00 AM</span></div></div>
            <Link className="rail-link" href="/publishing-queue">Open publishing queue <Icon name="arrow" size={15} /></Link>
          </section>
          <section className="rail-card consistency-card">
            <div className="rail-card-heading"><div><span className="eyebrow">A GOOD RHYTHM</span><h2>Weekly consistency</h2></div><span className="week-number">4<span>/5</span></span></div>
            <p>Four days with a lesson idea in motion this week.</p>
            <WeeklySummary />
            <div className="consistency-footer"><span><i /> 2 explainers published</span><span>this week</span></div>
          </section>
          <div className="rail-note"><span className="note-icon">✳</span><p><strong>Small steps add up.</strong><br />Pick up a draft whenever a good teaching idea finds you.</p></div>
        </aside>
      </div>
    </AppShell>
  );
}
