import type { Metadata } from "next";
import { CaseDashboard } from "@/components/cases/case-dashboard";

export const metadata: Metadata = { title: "Cases" };

export default function DashboardPage() {
  return <CaseDashboard />;
}
