import type { Metadata } from "next";
import { NewCaseWizard } from "@/components/wizard/new-case-wizard";

export const metadata: Metadata = { title: "New case" };

export default function NewCasePage() {
  return <NewCaseWizard />;
}
