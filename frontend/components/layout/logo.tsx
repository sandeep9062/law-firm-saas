import Link from "next/link";
import { Scale } from "lucide-react";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 rounded-md font-serif text-xl font-semibold text-primary">
      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Scale className="h-4 w-4" aria-hidden="true" />
      </span>
      Green Cases
    </Link>
  );
}
