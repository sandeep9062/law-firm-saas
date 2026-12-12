"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { submitPilotRequest } from "@/lib/api/client";
import { CASE_VOLUMES, pilotSchema, type PilotInput } from "@/lib/validation/schemas";

export function PilotForm() {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<PilotInput>({ resolver: zodResolver(pilotSchema) });

  const aria = (id: keyof PilotInput) => ({ id, "aria-invalid": !!errors[id], "aria-describedby": errors[id] ? `${id}-msg` : undefined });

  const onSubmit = async (values: PilotInput) => {
    setServerError(null);
    try { await submitPilotRequest(values); setSubmitted(true); }
    catch { setServerError("We couldn’t send your request. Check your connection and try again."); }
  };

  if (submitted) {
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-lg border bg-card p-8">
        <CheckCircle2 className="h-8 w-8 text-accent" aria-hidden="true" />
        <h3 className="text-2xl font-semibold">Request received</h3>
        <p className="text-muted-foreground">We’ll email you within one business day to schedule your pilot.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 rounded-lg border bg-card p-6 md:p-8">
      <Field id="name" label="Your name" error={errors.name?.message}><Input {...register("name")} {...aria("name")} autoComplete="name" /></Field>
      <Field id="firmName" label="Firm name" error={errors.firmName?.message}><Input {...register("firmName")} {...aria("firmName")} autoComplete="organization" /></Field>
      <Field id="email" label="Work email" error={errors.email?.message}><Input type="email" {...register("email")} {...aria("email")} autoComplete="email" /></Field>
      <Field id="casesPerMonth" label="Family-based cases per month" error={errors.casesPerMonth?.message}>
        <Select defaultValue="" {...register("casesPerMonth")} {...aria("casesPerMonth")}>
          <option value="" disabled>Select a range</option>
          {Object.values(CASE_VOLUMES).map((v) => <option key={v} value={v}>{v}</option>)}
        </Select>
      </Field>
      {serverError && <p role="alert" className="text-sm text-destructive">{serverError}</p>}
      <Button type="submit" variant="accent" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {isSubmitting ? "Sending…" : "Book a free pilot"}
      </Button>
    </form>
  );
}
