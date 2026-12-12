import Link from "next/link";
import { Check, FileText, Lock, ScanSearch, ShieldCheck, Timer, UserCheck, UploadCloud, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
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
      <section className="container grid gap-12 py-20 md:py-32 lg:grid-cols-[1.25fr_1fr] lg:items-center">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-3 py-1 text-xs font-semibold text-accent">
            Free pilot for new firms
          </div>
          <h1 className="text-balance font-serif text-5xl font-semibold leading-[1.1] text-primary md:text-6xl">
            Prepare family green card cases in hours, not days
          </h1>
          <p className="text-balance max-w-xl text-lg text-muted-foreground">
            Green Cases reads your clients’ documents, pre-fills the USCIS forms, and flags what needs a closer look, so your attorneys spend their time reviewing, not typing.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="accent" size="lg"><Link href="#pilot">Book a free pilot</Link></Button>
            <Button asChild variant="outline" size="lg"><Link href="/login">Log in</Link></Button>
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span>No credit card required · Attorney-reviewed, always</span>
          </div>
        </div>
        <Card className="shadow-md">
          <CardContent className="p-0">
            <HeroPreview />
          </CardContent>
          <CardFooter className="p-5">
            <p className="text-xs text-muted-foreground text-center">Illustration of extracted values with confidence, pending attorney approval.</p>
          </CardFooter>
        </Card>
      </section>

      <section id="how-it-works" className="scroll-mt-20 bg-secondary py-24">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-serif font-semibold text-primary">How it works</h2>
            <p className="mt-3 text-muted-foreground">From intake to filing, every step keeps the attorney in control.</p>
          </div>
          <ol className="grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="flex flex-col rounded-xl border bg-card p-6 shadow-sm hover:shadow-md transition-shadow group">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shrink-0">
                  <span className="text-sm font-semibold">{i + 1}</span>
                </div>
                <div className="mt-6 flex-1">
                  <h3 className="text-xl font-serif font-semibold">{s.title}</h3>
                  <p className="mt-3 text-muted-foreground leading-relaxed">{s.body}</p>
                </div>
                {s.icon && <div className="mt-4 flex items-center gap-1 text-muted-foreground group-hover:text-accent transition-colors"><s.icon className="h-4 w-4" aria-hidden="true" /><span className="text-xs font-medium">{s.icon === UploadCloud ? "Upload" : s.icon === ScanSearch ? "Extract" : "Approve"}</span></div>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container py-24">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-serif font-semibold text-primary">Built for small firms with real caseloads</h2>
          <p className="mt-3 text-muted-foreground">Tools that fit how your firm actually works.</p>
        </div>
        <ul className="grid gap-8 md:grid-cols-3">
          {benefits.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-xl border bg-card p-6 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent shrink-0 mb-4 group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-serif font-semibold">{title}</h3>
              <p className="mt-3 text-muted-foreground leading-relaxed">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="security" className="scroll-mt-20 bg-primary py-24 text-primary-foreground">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-serif font-semibold">Client data stays protected, and you stay in control</h2>
            <p className="mt-3 text-primary-foreground/80">Built around attorney responsibility and client confidentiality.</p>
          </div>
          <ul className="grid gap-8 md:grid-cols-3">
            {security.map(({ icon: Icon, title, body }) => (
              <li key={title}>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white shrink-0 mb-4">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-serif font-semibold">{title}</h3>
                <p className="mt-3 text-primary-foreground/80 leading-relaxed">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="pricing" className="container scroll-mt-20 py-24">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-serif font-semibold text-primary">Pay per case, no subscription</h2>
          <p className="mt-3 text-muted-foreground">Your pilot is free. Prices below are illustrative.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:max-w-3xl mx-auto">
          {plans.map((p) => (
            <Card key={p.name} className={cn(p.featured ? "shadow-md ring-1 ring-accent relative z-10" : "shadow-sm", "group")}>
              <CardHeader>
                {p.featured && <span className="mx-auto flex w-fit items-center rounded-full border border-accent bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">Most popular</span>}
                <CardTitle className="text-center">{p.name}</CardTitle>
                <p className="mt-1 text-center text-sm text-muted-foreground">{p.points.length} included items</p>
              </CardHeader>
              <CardContent className="text-center">
                <p className="mt-3"><span className="font-serif text-4xl font-semibold text-primary">{p.price}</span> <span className="text-muted-foreground">{p.unit}</span></p>
                <ul className="mt-6 space-y-3 text-left">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 px-4 text-sm">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button asChild variant={p.featured ? "accent" : "outline"} size="sm" className="w-full"><Link href="/login">Choose plan</Link></Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 bg-secondary py-24">
        <div className="container max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-serif font-semibold text-primary">Frequently asked questions</h2>
          </div>
          <Card className="mx-auto">
            <CardContent className="p-0"><Faq /></CardContent>
          </Card>
        </div>
      </section>

      <section id="pilot" className="container scroll-mt-20 grid gap-12 py-24 lg:grid-cols-2 lg:items-start">
        <div className="space-y-6">
          <h2 className="text-3xl font-serif font-semibold text-primary">Try Green Cases on your next case</h2>
          <p className="max-w-md text-muted-foreground leading-relaxed">Tell us about your firm. We’ll set up your account and help you run your first cases at no cost.</p>
          <ul className="space-y-4">
            <li className="flex items-start gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /><span className="text-sm">Free pilot — run real cases at no cost</span></li>
            <li className="flex items-start gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /><span className="text-sm">Per-case billing only after the pilot</span></li>
            <li className="flex items-start gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /><span className="text-sm">No commitment, cancel anytime</span></li>
          </ul>
        </div>
        <Card className="shadow-sm">
          <CardContent className="p-6 md:p-8">
            <PilotForm />
          </CardContent>
        </Card>
      </section>
    </>
  );
}
