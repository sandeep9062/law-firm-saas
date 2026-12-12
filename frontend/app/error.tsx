"use client";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatePanel } from "@/components/ui/state-panel";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="container py-16">
      <StatePanel tone="error" icon={AlertTriangle} title="Something went wrong" description="An unexpected error occurred. Your data hasn’t been changed." action={<Button onClick={reset}>Try again</Button>} />
    </main>
  );
}
