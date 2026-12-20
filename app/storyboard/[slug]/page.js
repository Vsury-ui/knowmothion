import PlannedPage from "../../components/PlannedPage";

export default async function StoryboardPage({ params }) {
  const { slug } = await params;
  const title = slug === "the-water-cycle" ? "The water cycle" : "Storyboard editor";
  return <PlannedPage eyebrow="DRAFT STORYBOARD" title={title} description="Storyboard editing and conversational revision are planned as the next project workflow after this application shell." steps={["Edit scene narration and visual direction", "Request a natural-language revision", "Save a version before generating video"]} />;
}
