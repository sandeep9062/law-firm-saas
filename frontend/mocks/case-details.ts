import type { ActivityEntry, Case, CaseDetail, CaseDocument, CaseForm, EvidenceItem, ExtractedField, FormFieldValue } from "@/types";

const fmt = (iso: string) => { const [y, m, d] = iso.split("-"); return `${m}/${d}/${y}`; };
const split = (n: string) => { const p = n.trim().split(/\s+/); return { given: p.slice(0, -1).join(" ") || p[0], family: p[p.length - 1] }; };
const f = (label: string, value: string, confidence: number): ExtractedField => ({ label, value, confidence });

export function buildCaseDetail(c: Case): CaseDetail {
  const spouse = c.caseType.includes("Spouse");
  const b = split(c.beneficiary.fullName);
  const p = split(c.petitioner.fullName);
  const stage = c.status === "Intake" ? 0 : c.status === "Documents" ? 1 : 2;
  const up = c.createdAt;

  const all: CaseDocument[] = [
    { id: `${c.id}_d1`, name: "beneficiary-passport.pdf", type: "Passport", uploadedAt: up, status: "Extracted", extracted: [
      f("Surname", b.family, 99), f("Given names", b.given, 99), f("Date of birth", fmt(c.beneficiary.dateOfBirth), 98),
      f("Country of citizenship", c.beneficiary.countryOfBirth, 96), f("Passport number", "X" + c.id.slice(2) + "4471", 91)] },
    { id: `${c.id}_d2`, name: "beneficiary-birth-certificate.pdf", type: "Birth certificate", uploadedAt: up, status: "Needs review", extracted: [
      f("Full name", c.beneficiary.fullName, 94), f("Date of birth", fmt(c.beneficiary.dateOfBirth), 93),
      f("Country of birth", c.beneficiary.countryOfBirth, 95), f("Parents’ names", "Handwritten, partly illegible", 58)] },
    spouse
      ? { id: `${c.id}_d3`, name: "marriage-certificate.pdf", type: "Marriage certificate", uploadedAt: up, status: "Extracted", extracted: [
          f("Spouse 1", c.petitioner.fullName, 97), f("Spouse 2", c.beneficiary.fullName, 97), f("Date of marriage", "05/14/2025", 96), f("Place of marriage", "Cook County, IL", 84)] }
      : { id: `${c.id}_d3`, name: "petitioner-birth-certificate.pdf", type: "Birth certificate", uploadedAt: up, status: "Extracted", extracted: [
          f("Full name", c.petitioner.fullName, 96), f("Date of birth", fmt(c.petitioner.dateOfBirth), 95), f("Parents’ names", "Listed", 90)] },
    { id: `${c.id}_d4`, name: "petitioner-2025-tax-return.pdf", type: "Tax return", uploadedAt: up, status: "Extracted", extracted: [
      f("Tax year", "2025", 99), f("Filer", c.petitioner.fullName, 97), f("Filing status", "Married filing jointly", 92), f("Adjusted gross income", "$74,200", 88)] },
  ];
  const documents = stage === 0 ? [] : stage === 1 ? all.slice(0, 2) : all;
  const has = (id: string) => documents.some((d) => d.id === `${c.id}_${id}`);
  const v = (ok: boolean, value: string, conf: number) => (ok ? { value, confidence: conf } : { value: "", confidence: 0 });
  const field = (id: string, label: string, source: string, x: { value: string; confidence: number }): FormFieldValue => ({ id, label, source, ...x });

  const passport = "Passport", birth = "Birth certificate", marriage = "Marriage certificate", tax = "Tax return";
  const common = (): FormFieldValue[] => [
    field("bf", "Beneficiary family name", passport, v(has("d1"), b.family, 99)),
    field("bg", "Beneficiary given name", passport, v(has("d1"), b.given, 99)),
    field("bd", "Beneficiary date of birth", passport, v(has("d1"), fmt(c.beneficiary.dateOfBirth), 98)),
    field("bc", "Beneficiary country of birth", birth, v(has("d2"), c.beneficiary.countryOfBirth, 95)),
  ];
  const forms: CaseForm[] = c.forms.map((formId) => {
    let fields: FormFieldValue[];
    if (formId === "I-130") {
      fields = [
        field("pf", "Petitioner family name", "Case intake", { value: p.family, confidence: 100 }),
        field("pg", "Petitioner given name", "Case intake", { value: p.given, confidence: 100 }),
        ...common(),
        field("dm", spouse ? "Date of marriage" : "Relationship", spouse ? marriage : birth, spouse ? v(has("d3"), "05/14/2025", 96) : v(has("d3"), c.caseType.includes("Parent") ? "Parent" : "Sibling", 90)),
      ];
    } else if (formId === "I-485") {
      fields = [...common(), field("an", "A-Number", "Not in documents", { value: "", confidence: 0 }),
        field("pn", "Passport number", passport, v(has("d1"), "X" + c.id.slice(2) + "4471", 91))];
    } else if (formId === "I-765") {
      fields = [...common(), field("ec", "Eligibility category", "Case type", { value: "(c)(9)", confidence: 78 })];
    } else {
      fields = [field("hi", "Sponsor’s adjusted gross income", tax, v(has("d4"), "$74,200", 88)),
        field("ty", "Tax year", tax, v(has("d4"), "2025", 99)), field("hh", "Household size", "Case intake", { value: "2", confidence: 72 })];
    }
    return { formId, fields };
  });

  const needsI485 = c.forms.includes("I-485");
  const done = c.status === "Ready to File" || c.status === "Attorney Review";
  const mk = (id: string, label: string, required: boolean, uploaded: boolean): EvidenceItem => ({ id, label, required, uploaded });
  const evidence: EvidenceItem[] = [
    mk("e1", "Beneficiary passport (biographic page)", true, has("d1")),
    mk("e2", "Beneficiary birth certificate", true, has("d2")),
    mk("e3", spouse ? "Marriage certificate" : "Petitioner birth certificate showing relationship", true, has("d3")),
    mk("e4", "Proof of petitioner’s U.S. citizenship", true, done),
    ...(c.forms.includes("I-864") ? [mk("e5", "Petitioner’s most recent tax return", true, has("d4"))] : []),
    ...(needsI485 ? [mk("e6", "Passport-style photos (2)", true, done), mk("e7", "Medical exam, Form I-693", true, c.status === "Ready to File")] : []),
    ...(spouse ? [mk("e8", "Joint financial records or lease", false, c.status === "Ready to File"), mk("e9", "Photos of the couple together", false, done)] : []),
  ];
  const ready = c.status === "Ready to File";
  return {
    case: c, documents, forms, evidence, coverLetter: buildCoverLetter(c), activity: buildInitialActivity(c),
    reviewChecks: REVIEW_CHECKS.map((r) => ({ ...r, checked: ready })),
    ...(ready ? { approvedBy: c.assignedTo, approvedAt: `${c.createdAt}T16:00:00` } : {}),
  };
}

export function buildCoverLetter(c: Case): string {
  const spouse = c.caseType.includes("Spouse");
  const rel = spouse ? "spouse" : c.caseType.includes("Parent") ? "parent" : "sibling";
  return `Dear Immigration Officer:

On behalf of our client, ${c.petitioner.fullName}, a U.S. citizen, we respectfully submit this ${c.caseType} filing for ${c.beneficiary.fullName}, the petitioner's ${rel}, born in ${c.beneficiary.countryOfBirth}.

Enclosed please find the following forms: ${c.forms.join(", ")}, together with the supporting evidence listed in the attached index.

${spouse ? "[Attorney to complete: summary of the bona fide marriage and supporting evidence.]" : "[Attorney to complete: summary of the qualifying family relationship and supporting evidence.]"}

Please direct all correspondence regarding this matter to our office. Thank you for your attention to this petition.

Respectfully submitted,

${c.assignedTo}
Attorney for the Petitioner and Beneficiary`;
}

export function buildInitialActivity(c: Case): ActivityEntry[] {
  const day = c.createdAt;
  const items: ActivityEntry[] = [{ id: `${c.id}_a1`, at: `${day}T09:00:00`, actor: c.assignedTo, action: "Created the case" }];
  if (c.status !== "Intake") items.push({ id: `${c.id}_a2`, at: `${day}T09:20:00`, actor: c.assignedTo, action: "Uploaded client documents" });
  if (["AI Draft", "Attorney Review", "Ready to File"].includes(c.status)) items.push({ id: `${c.id}_a3`, at: `${day}T09:25:00`, actor: "Green Cases AI", action: "Extracted document data and pre-filled forms (draft, pending attorney review)" });
  return items;
}

export const REVIEW_CHECKS = [
  { id: "r1", label: "I reviewed every pre-filled field on all forms against the source documents", required: true },
  { id: "r2", label: "All low-confidence and missing fields are verified or corrected", required: true },
  { id: "r3", label: "Required evidence is complete, or gaps are addressed in the cover letter", required: true },
  { id: "r4", label: "I reviewed and edited the cover letter", required: true },
  { id: "r5", label: "I confirmed eligibility and key facts with the client (prior filings, inadmissibility, relationship)", required: true },
  { id: "r6", label: "Client has reviewed the forms and is ready to sign", required: false },
];
