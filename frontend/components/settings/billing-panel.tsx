import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/** Placeholder. Replace with Stripe customer portal data once billing exists. */
export function BillingPanel() {
  return (
    <div className="max-w-xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Current plan</CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <p className="mt-2 text-lg font-medium">Free pilot</p>
          <p className="mt-1 text-sm text-muted-foreground">Per-case billing begins after your pilot. You’ll see usage and invoices here.</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Payment method</CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <p className="mt-2 flex items-center gap-2 text-muted-foreground"><CreditCard className="h-4 w-4" aria-hidden="true" />No payment method on file</p>
          <Button className="mt-4" variant="outline" disabled aria-describedby="billing-note">Add payment method</Button>
          <p id="billing-note" className="mt-2 text-sm text-muted-foreground">Billing is not available in this demo.</p>
        </CardContent>
      </Card>
    </div>
  );
}
