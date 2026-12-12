"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth/auth";
import { loginSchema, signUpSchema, type LoginInput, type SignUpInput } from "@/lib/validation/schemas";

const SUBMIT_ERROR = "We couldn’t sign you in. Check your details and try again.";

export function LoginForm() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (v: LoginInput) => {
    setError(null);
    try { await signIn(v.email, v.password); router.push("/app"); } catch { setError(SUBMIT_ERROR); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Field id="email" label="Email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-msg" : undefined} {...register("email")} />
      </Field>
      <Field id="password" label="Password" error={errors.password?.message}>
        <Input id="password" type="password" autoComplete="current-password" aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-msg" : undefined} {...register("password")} />
      </Field>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}Log in</Button>
      <p className="text-center text-sm text-muted-foreground">New to Green Cases? <Link href="/signup" className="font-medium text-accent underline">Create an account</Link></p>
    </form>
  );
}

export function SignUpForm() {
  const { signUp } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignUpInput>({ resolver: zodResolver(signUpSchema) });

  const onSubmit = async (v: SignUpInput) => {
    setError(null);
    try { await signUp(v.name, v.firmName, v.email, v.password); router.push("/app"); } catch { setError("We couldn’t create your account. Try again."); }
  };

  const fields: { id: keyof SignUpInput; label: string; type: string; auto: string; hint?: string }[] = [
    { id: "name", label: "Your name", type: "text", auto: "name" },
    { id: "firmName", label: "Firm name", type: "text", auto: "organization" },
    { id: "email", label: "Work email", type: "email", auto: "email" },
    { id: "password", label: "Password", type: "password", auto: "new-password", hint: "At least 8 characters." },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {fields.map((f) => (
        <Field key={f.id} id={f.id} label={f.label} error={errors[f.id]?.message} hint={f.hint}>
          <Input id={f.id} type={f.type} autoComplete={f.auto} aria-invalid={!!errors[f.id]} aria-describedby={errors[f.id] || f.hint ? `${f.id}-msg` : undefined} {...register(f.id)} />
        </Field>
      ))}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}Create account</Button>
      <p className="text-center text-sm text-muted-foreground">Already have an account? <Link href="/login" className="font-medium text-accent underline">Log in</Link></p>
    </form>
  );
}
