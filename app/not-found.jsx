import Link from "next/link";
import AppShell from "./components/AppShell";

export default function NotFound() {
  return <AppShell><section className="placeholder-page"><span className="eyebrow">404 · PAGE NOT FOUND</span><h1>This page is still finding its path.</h1><p>Head back to your studio home to continue working on a lesson explainer.</p><Link className="button button-primary" href="/">Go to home</Link></section></AppShell>;
}
