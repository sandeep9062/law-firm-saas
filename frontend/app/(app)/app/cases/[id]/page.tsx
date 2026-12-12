import type { Metadata } from "next";
import { CaseDetailView } from "@/components/case-detail/case-detail-view";

export const metadata: Metadata = { title: "Case" };

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CaseDetailView id={id} />;
}
