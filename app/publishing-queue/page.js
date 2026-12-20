import PlannedPage from "../components/PlannedPage";

export default function PublishingQueuePage() {
  return <PlannedPage active="Publishing queue" eyebrow="SHARE YOUR EXPLAINERS" title="Publishing queue" description="Queue management will connect to account status, approvals, and the scheduling rules described in the API contract." steps={["Review approved video versions", "Schedule or reschedule a post", "Recover from a definite publish failure"]} />;
}
