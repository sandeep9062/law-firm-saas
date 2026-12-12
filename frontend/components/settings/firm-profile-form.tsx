"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { StatePanel } from "@/components/ui/state-panel";
import { getFirmProfile, updateFirmProfile } from "@/lib/api/client";
import { settingsKeys } from "@/lib/api/keys";
import { firmProfileSchema, type FirmProfileInput } from "@/lib/validation/schemas";

const FIELDS: { id: keyof FirmProfileInput; label: string; type: string; auto: string }[] = [
  { id: "name", label: "Firm name", type: "text", auto: "organization" },
  { id: "address", label: "Address", type: "text", auto: "street-address" },
  { id: "phone", label: "Phone", type: "tel", auto: "tel" },
  { id: "website", label: "Website (optional)", type: "url", auto: "url" },
];

export function FirmProfileForm() {
  const qc = useQueryClient();
  const { data, isPending, isError, refetch } = useQuery({ queryKey: settingsKeys.firm, queryFn: getFirmProfile });
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<FirmProfileInput>({ resolver: zodResolver(firmProfileSchema) });
  useEffect(() => { if (data) reset(data); }, [data, reset]);

  const save = useMutation({
    mutationFn: updateFirmProfile,
    onSuccess: (saved) => { qc.setQueryData(settingsKeys.firm, saved); reset(saved); },
  });

  if (isPending) return <div role="status" aria-label="Loading firm profile" className="h-72 max-w-xl animate-pulse rounded-lg bg-secondary" />;
  if (isError) return <StatePanel tone="error" icon={AlertTriangle} title="We couldn’t load your firm profile" description="Check your connection and try again." action={<Button onClick={() => refetch()}>Try again</Button>} />;

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>Firm profile</CardTitle>
        <CardDescription>Update your firm’s contact details.</CardDescription>
      </CardHeader>
      <CardContent className="p-6 pt-0 space-y-5">
        <form onSubmit={handleSubmit((v) => save.mutate(v))} noValidate>
          {FIELDS.map((f) => (
            <Field key={f.id} id={f.id} label={f.label} error={errors[f.id]?.message}>
              <Input id={f.id} type={f.type} autoComplete={f.auto} aria-invalid={!!errors[f.id]} aria-describedby={errors[f.id] ? `${f.id}-msg` : undefined} {...register(f.id)} />
            </Field>
          ))}
          <div className="flex items-center gap-4">
            <Button type="submit" disabled={!isDirty || save.isPending}>{save.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}Save changes</Button>
            <p role="status" className="text-sm text-muted-foreground">{save.isSuccess && !isDirty ? "Saved." : ""}</p>
          </div>
          {save.isError && <p role="alert" className="text-sm text-destructive">We couldn’t save your changes. Try again.</p>}
        </form>
      </CardContent>
    </Card>
  );
}
