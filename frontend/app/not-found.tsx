import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatePanel } from "@/components/ui/state-panel";

export default function NotFound() {
  return (
    <main id="main" className="container py-16">
      <StatePanel icon={SearchX} title="Page not found" description="The page you’re looking for doesn’t exist or has moved."
        action={<Button asChild><Link href="/">Back to home</Link></Button>} />
    </main>
  );
}
