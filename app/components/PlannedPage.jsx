import Link from "next/link";
import AppShell from "./AppShell";

export default function PlannedPage({ eyebrow = "NEXT IN THE STUDIO", title, description, active = "Home", steps = [] }) {
  return (
    <AppShell active={active}>
      <section className="placeholder-page">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
        {steps.length > 0 && <div className="placeholder-steps">{steps.map((step, index) => <div className="placeholder-step" key={step}><span>{String(index + 1).padStart(2, "0")}</span>{step}</div>)}</div>}
        <Link className="button button-secondary" href="/">Back to studio home</Link>
      </section>
    </AppShell>
  );
}
