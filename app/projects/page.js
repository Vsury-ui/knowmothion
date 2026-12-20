import PlannedPage from "../components/PlannedPage";

export default function ProjectsPage() {
  return <PlannedPage active="Projects" eyebrow="YOUR LIBRARY" title="Projects" description="Your project library is the next front-end slice. The shared navigation and responsive studio frame are in place." steps={["Search and filter by project status", "Open a draft or review a published version", "Start a new lesson explainer"]} />;
}
