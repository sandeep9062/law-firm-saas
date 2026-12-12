import type { ReactNode } from "react";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { DisclaimerFooter } from "@/components/layout/disclaimer-footer";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <MarketingHeader />
      <main id="main">{children}</main>
      <DisclaimerFooter />
    </>
  );
}
