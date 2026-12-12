import Link from "next/link";
import { Check, FileText, Lock, ScanSearch, ShieldCheck, Timer, UserCheck, UploadCloud, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Faq } from "@/components/marketing/faq";
import { HeroPreview } from "@/components/marketing/hero-preview";
import { PilotForm } from "@/components/marketing/pilot-form";

const steps = [
  { icon: UploadCloud, title: "Upload client documents", body: "Passports, certificates, tax returns, and evidence, in any order." },
  { icon: ScanSearch, title: "Review pre-filled forms", body: "Data is extracted and placed on I-130, I-485, I-765, and I-864, each field with a confidence level." },
  { icon: UserCheck, title: "Approve and export", body: "You check, edit, and sign off. Export only unlocks when every required check is done." },
];

const benefits: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Timer, title: "Hours of data entry, gone", body: "Stop retyping the same names, dates, and addresses across four forms." },
  { icon: FileText, title: "Nothing missing", body: "An evidence checklist shows what’s required and what’s uploaded." },
  { icon: Check, title: "Consistent drafts", body: "A cover letter drafted from the case file, ready for your edits." },
];

const security: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Lock, title: "Encrypted", body: "Documents and data are encrypted in transit and at rest." },
  { icon: ShieldCheck, title: "No training on client data", body: "Your clients’ information is never used to train AI models." },
  { icon: UserCheck, title: "Attorney review required", body: "The AI only assists. Nothing is exported without attorney approval." },
];

const plans = [
  { name: "Petition only", price: "$99", unit: "per case", points: ["Form I-130", "Evidence checklist", "Cover letter draft"] },
  { name: "Full family package", price: "$199", unit: "per case", points: ["I-130, I-485, I-765, I-864", "Evidence checklist", "Cover letter draft", "Attorney review workflow"], featured: true },
];

export default function LandingPage() {
  return (
    <>
      <section className="container grid gap-12 py-16 md:py-24 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <h1 className="text-4xl font-semibold leading-tight text-primary md:text-6xl">Prepare family green card cases in hours, not days</h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            CaseFlow reads your clients’ documents, pre-fills the USCIS forms, and flags what needs a closer look, so your attorneys spend their time reviewing, not typing.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="accent" size="lg"><Link href="#pilot">Book a free pilot</Link></Button>
            <Button asChild variant="outline" size="lg"><Link href="/login">Log in</Link></Button>
          </div>
        </div>
        <HeroPreview />
      </section>

      <section id="how-it-works" className="scroll-mt-20 bg-secondary py-20">
        <div className="container">
          <h2 className="text-3xl font-semibold text-primary">How it works</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-lg border bg-card p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">{i + 1}</span>
                <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container py-20">
        <h2 className="text-3xl font-semibold text-primary">Built for small firms with real caseloads</h2>
        <ul className="mt-10 grid gap-8 md:grid-cols-3">
          {benefits.map(({ icon: Icon, title, body }) => (
            <li key={title}><Icon className="h-6 w-6 text-accent" aria-hidden="true" /><h3 className="mt-3 text-xl font-semibold">{title}</h3><p className="mt-2 text-muted-foreground">{body}</p></li>
          ))}
        </ul>
      </section>

      <section id="security" className="scroll-mt-20 bg-primary py-20 text-primary-foreground">
        <div className="container">
          <h2 className="text-3xl font-semibold">Client data stays protected, and you stay in control</h2>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {security.map(({ icon: Icon, title, body }) => (
              <li key={title}><Icon className="h-6 w-6" aria-hidden="true" /><h3 className="mt-3 text-xl font-semibold">{title}</h3><p className="mt-2 text-primary-foreground/80">{body}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <section id="pricing" className="container scroll-mt-20 py-20">
        <h2 className="text-3xl font-semibold text-primary">Pay per case, no subscription</h2>
        <p className="mt-3 text-muted-foreground">Your pilot is free. Prices below are illustrative.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:max-w-3xl">
          {plans.map((p) => (
            <div key={p.name} className={p.featured ? "rounded-lg border-2 border-accent bg-card p-6" : "rounded-lg border bg-card p-6"}>
              <h3 className="text-xl font-semibold">{p.name}</h3>
              <p className="mt-3"><span className="font-serif text-4xl font-semibold text-primary">{p.price}</span> <span className="text-muted-foreground">{p.unit}</span></p>
              <ul className="mt-5 space-y-2">
                {p.points.map((pt) => <li key={pt} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />{pt}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 bg-secondary py-20">
        <div className="container max-w-3xl">
          <h2 className="text-3xl font-semibold text-primary">Frequently asked questions</h2>
          <div className="mt-8"><Faq /></div>
        </div>
      </section>

      <section id="pilot" className="container scroll-mt-20 grid gap-10 py-20 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-semibold text-primary">Try CaseFlow on your next case</h2>
          <p className="mt-4 max-w-md text-muted-foreground">Tell us about your firm. We’ll set up your account and help you run your first cases at no cost.</p>
        </div>
        <PilotForm />
      </section>
    </>
  );
}
