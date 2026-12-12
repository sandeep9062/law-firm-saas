"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Loader2, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { StatePanel } from "@/components/ui/state-panel";
import { ApiError, inviteMember, listTeam, removeMember } from "@/lib/api/client";
import { settingsKeys } from "@/lib/api/keys";
import { useAuth } from "@/lib/auth/auth";
import type { TeamMember } from "@/types";
import { ROLES, inviteSchema, type InviteInput } from "@/lib/validation/schemas";

export function TeamPanel() {
  const qc = useQueryClient();
  const [toRemove, setToRemove] = useState<TeamMember | null>(null);
  const { user } = useAuth();
  const { data, isPending, isError, refetch } = useQuery({ queryKey: settingsKeys.team, queryFn: listTeam });
  const refresh = () => qc.invalidateQueries({ queryKey: settingsKeys.team });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<InviteInput>({ resolver: zodResolver(inviteSchema), defaultValues: { role: "Paralegal" } });

  const invite = useMutation({ mutationFn: inviteMember, onSuccess: () => { reset({ name: "", email: "", role: "Paralegal" }); refresh(); } });
  const remove = useMutation({ mutationFn: removeMember, onSuccess: refresh });
  const inviteError = invite.error instanceof ApiError ? invite.error.message : invite.isError ? "We couldn’t send the invite. Try again." : null;

  return (
    <div className="space-y-10">
      <ConfirmDialog open={toRemove !== null} title={`Remove ${toRemove?.name ?? "member"}?`} description="They will lose access to all cases in your firm." confirmLabel="Remove"
        onCancel={() => setToRemove(null)} onConfirm={() => { if (toRemove) remove.mutate(toRemove.id); setToRemove(null); }} />
      <Card>
        <CardHeader>
          <CardTitle>Team members</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {isPending ? (
            <div role="status" aria-label="Loading team" className="h-40 animate-pulse rounded-lg bg-secondary" />
          ) : isError ? (
            <StatePanel tone="error" icon={AlertTriangle} title="We couldn’t load your team" description="Check your connection and try again." action={<Button onClick={() => refetch()}>Try again</Button>} />
          ) : data.length === 0 ? (
            <StatePanel icon={Users} title="No team members" description="Invite a colleague to work on cases with you." />
          ) : (
            <ul className="divide-y rounded-lg border bg-card">
              {data.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center gap-3 p-4">
                  <div className="min-w-0 flex-1"><p className="font-medium">{m.name}</p><p className="truncate text-sm text-muted-foreground">{m.email}</p></div>
                  <span className="text-sm">{m.role}</span>
                  <span className={m.status === "Active" ? "rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-900" : "rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900"}>{m.status}</span>
                  {m.email !== user?.email && (
                    <Button variant="ghost" size="sm" aria-label={`Remove ${m.name}`} disabled={remove.isPending}
                      onClick={() => setToRemove(m)}>Remove</Button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {remove.isError && <p role="alert" className="mt-2 text-sm text-destructive">We couldn’t remove that member. Try again.</p>}
        </CardContent>
      </Card>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Invite a colleague</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-5">
          <form onSubmit={handleSubmit((v) => invite.mutate(v))} noValidate>
            <Field id="inv-name" label="Name" error={errors.name?.message}>
              <Input id="inv-name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "inv-name-msg" : undefined} {...register("name")} />
            </Field>
            <Field id="inv-email" label="Email" error={errors.email?.message}>
              <Input id="inv-email" type="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "inv-email-msg" : undefined} {...register("email")} />
            </Field>
            <Field id="inv-role" label="Role"><Select id="inv-role" {...register("role")}>{Object.values(ROLES).map((r) => <option key={r}>{r}</option>)}</Select></Field>
            {inviteError && <p role="alert" className="text-sm text-destructive">{inviteError}</p>}
            <Button type="submit" disabled={invite.isPending}>
              {invite.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UserPlus className="h-4 w-4" aria-hidden="true" />}Send invite
            </Button>
            <p role="status" className="text-sm text-muted-foreground">{invite.isSuccess ? "Invite sent." : ""}</p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
