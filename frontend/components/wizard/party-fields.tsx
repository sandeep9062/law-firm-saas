import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { NewCaseInput } from "@/lib/validation/schemas";

type Prefix = "petitioner" | "beneficiary";
interface Props { prefix: Prefix; legend: string; hint: string; register: UseFormRegister<NewCaseInput>; errors: FieldErrors<NewCaseInput> }

export function PartyFields({ prefix, legend, hint, register, errors }: Props) {
  const f = (k: "Name" | "Dob" | "Country" | "Email") => `${prefix}${k}` as const;
  const rows = [
    { k: "Name", label: "Full legal name", type: "text", auto: "off" },
    { k: "Dob", label: "Date of birth", type: "date", auto: "off" },
    { k: "Country", label: "Country of birth", type: "text", auto: "off" },
    { k: "Email", label: "Email (optional)", type: "email", auto: "off" },
  ] as const;
  return (
    <fieldset className="space-y-5 rounded-lg border bg-card p-6">
      <legend className="px-2 font-serif text-xl font-semibold">{legend}</legend>
      <p className="-mt-2 text-sm text-muted-foreground">{hint}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        {rows.map((r) => {
          const key = f(r.k); const err = errors[key]?.message;
          return (
            <Field key={key} id={key} label={r.label} error={err}>
              <Input id={key} type={r.type} autoComplete={r.auto} aria-invalid={!!err} aria-describedby={err ? `${key}-msg` : undefined} {...register(key)} />
            </Field>
          );
        })}
      </div>
    </fieldset>
  );
}
