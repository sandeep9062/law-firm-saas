"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { createCase } from "@/lib/api/client";
import { newCaseSchema, type NewCaseInput } from "@/lib/validation/schemas";
import { CASE_TYPES, CASE_TYPE_INFO, type CaseType } from "@/types";
import { PartyFields } from "./party-fields";
import { Stepper } from "./stepper";

const STEPS = ["Case type", "People", "Documents"];
const STEP_FIELDS: (keyof NewCaseInput)[][] = [
  ["caseType"],
  ["petitionerName", "petitionerDob", "petitionerCountry", "petitionerEmail", "beneficiaryName", "beneficiaryDob", "beneficiaryCountry", "beneficiaryEmail"],
  [],
];

export function NewCaseWizard() {
  const router = useRouter();
  const qc = useQueryClient();
  const [step, setStep] = useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const { register, handleSubmit, trigger, watch, formState: { errors } } = useForm<NewCaseInput>({
    resolver: zodResolver(newCaseSchema),
    defaultValues: { petitionerEmail: "", beneficiaryEmail: "" },
  });

  const mutation = useMutation({
    mutationFn: (v: NewCaseInput) => createCase({
      caseType: v.caseType as CaseType, documentCount: files.length,
      petitioner: { fullName: v.petitionerName, dateOfBirth: v.petitionerDob, countryOfBirth: v.petitionerCountry, email: v.petitionerEmail || undefined },
      beneficiary: { fullName: v.beneficiaryName, dateOfBirth: v.beneficiaryDob, countryOfBirth: v.beneficiaryCountry, email: v.beneficiaryEmail || undefined },
    }),
    onSuccess: (c) => { qc.invalidateQueries({ queryKey: ["cases"] }); router.push(`/app/cases/${c.id}`); },
  });

  const next = async () => { if (await trigger(STEP_FIELDS[step])) setStep((s) => s + 1); };
  // eslint-disable-next-line react-hooks/incompatible-library
  const selected = watch("caseType");

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-primary">New case</h1>
        <p className="mt-1 text-muted-foreground">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
      </div>
      <Stepper steps={STEPS} current={step} />

      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="space-y-6">
        <div hidden={step !== 0}>
          <Card>
            <CardHeader>
              <CardTitle>What kind of case is this?</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <fieldset className="space-y-3">
                {Object.values(CASE_TYPES).map((t) => (
                  <label key={t} className="flex cursor-pointer gap-3 rounded-lg border bg-card p-4 has-[:checked]:border-accent has-[:checked]:bg-accent/5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
                    <input type="radio" value={t} className="mt-1 h-4 w-4 accent-[hsl(var(--accent))]" {...register("caseType")} />
                    <span>
                      <span className="block font-medium">{t}</span>
                      <span className="block text-sm text-muted-foreground">{CASE_TYPE_INFO[t].description}</span>
                      <span className="mt-1 block text-sm">Forms: {CASE_TYPE_INFO[t].forms.join(", ")}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
              {errors.caseType && <p role="alert" className="mt-3 text-sm text-destructive">{errors.caseType.message}</p>}
            </CardContent>
          </Card>
        </div>

        <div hidden={step !== 1} className="space-y-6">
          <Card>
            <CardContent className="p-4">
              <PartyFields prefix="petitioner" legend="Petitioner (U.S. citizen)" hint="The person filing the petition." register={register} errors={errors} />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <PartyFields prefix="beneficiary" legend="Beneficiary" hint="The relative applying for the green card." register={register} errors={errors} />
            </CardContent>
          </Card>
        </div>

        {step === 2 && (
          <Card className="space-y-4">
            <CardHeader className="pb-3">
              <CardTitle>Upload documents</CardTitle>
              <CardDescription>Passports, birth and marriage certificates, tax returns. You can skip this and upload later.</CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <FileDropzone files={files} onChange={setFiles} />
              {selected && <p className="mt-3 text-sm text-muted-foreground">Creating a <strong>{selected}</strong> case with {files.length} document{files.length === 1 ? "" : "s"}. Files stay on this device in demo mode.</p>}
            </CardContent>
          </Card>
        )}

        {mutation.isError && <p role="alert" className="text-sm text-destructive">We couldn’t create the case. Your entries are saved here, so try again.</p>}

        <div className="flex justify-between border-t pt-6">
          {step === 0 ? (
            <Button type="button" variant="ghost" onClick={() => router.push("/app")}>Cancel</Button>
          ) : (
            <Button type="button" variant="outline" onClick={() => setStep((s) => s - 1)}><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back</Button>
          )}
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={next}>Continue<ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
          ) : (
            <Button type="submit" variant="accent" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}Create case
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
