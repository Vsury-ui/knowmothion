import PlannedPage from "../../components/PlannedPage";

export default function AccountSettingsPage() {
  return <PlannedPage active="Settings" eyebrow="YOUR PREFERENCES" title="Settings and accounts" description="Account connection, publishing preferences, and notifications will be built after the authentication and project flows." steps={["Connect an Instagram account", "Choose a default schedule and timezone", "Manage publishing notifications"]} />;
}
