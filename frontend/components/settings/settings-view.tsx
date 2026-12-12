"use client";
import { Tabs } from "@/components/ui/tabs";
import { BillingPanel } from "./billing-panel";
import { FirmProfileForm } from "./firm-profile-form";
import { TeamPanel } from "./team-panel";

export function SettingsView() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-primary">Settings</h1>
        <p className="mt-1 text-muted-foreground">Manage your firm, team, and billing.</p>
      </div>
      <Tabs label="Settings sections" tabs={[
        { id: "firm", label: "Firm profile", panel: <FirmProfileForm /> },
        { id: "team", label: "Team", panel: <TeamPanel /> },
        { id: "billing", label: "Billing", panel: <BillingPanel /> },
      ]} />
    </div>
  );
}
