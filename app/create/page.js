import PlannedPage from "../components/PlannedPage";

export default function CreateVideoPage() {
  return <PlannedPage eyebrow="START WITH AN IDEA" title="Create a video" description="The new-project form will capture a topic, audience, tone, and target length before generating an editable storyboard." steps={["Describe the lesson topic or source", "Choose grade, tone, and a length up to 60 seconds", "Review the storyboard draft before video generation"]} />;
}
