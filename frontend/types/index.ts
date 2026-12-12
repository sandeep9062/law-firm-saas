export type CaseType = "I-130 + I-485 (Spouse of USC)" | "I-130 (Spouse of USC)" | "I-130 + I-485 (Parent of USC)" | "I-130 (Sibling of USC)";
export type CaseStatus = "Intake" | "Documents" | "AI Draft" | "Attorney Review" | "Ready to File";
export type FormId = "I-130" | "I-485" | "I-765" | "I-864";

export interface Party {
  fullName: string;
  dateOfBirth: string;
  countryOfBirth: string;
  email?: string;
}

export interface Case {
  id: string;
  clientName: string;
  petitioner: Party;
  beneficiary: Party;
  caseType: CaseType;
  status: CaseStatus;
  deadline: string; // ISO date
  progress: number; // 0-100
  forms: FormId[];
  assignedTo: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  firmName: string;
  role: "Attorney" | "Paralegal" | "Admin";
}

export interface CaseFilters {
  search?: string;
  status?: CaseStatus | "all";
}

export const CASE_TYPES = {
  "I-130 + I-485 (Spouse of USC)": "I-130 + I-485 (Spouse of USC)",
  "I-130 (Spouse of USC)": "I-130 (Spouse of USC)",
  "I-130 + I-485 (Parent of USC)": "I-130 + I-485 (Parent of USC)",
  "I-130 (Sibling of USC)": "I-130 (Sibling of USC)",
} as const satisfies Record<CaseType, CaseType>;

export const CASE_TYPE_INFO: Record<CaseType, { forms: FormId[]; description: string }> = {
  "I-130 + I-485 (Spouse of USC)": { forms: ["I-130", "I-485", "I-765", "I-864"], description: "Beneficiary is in the U.S. and files for adjustment of status with the petition." },
  "I-130 (Spouse of USC)": { forms: ["I-130"], description: "Petition only, for a spouse who will complete consular processing." },
  "I-130 + I-485 (Parent of USC)": { forms: ["I-130", "I-485", "I-765", "I-864"], description: "Immediate-relative parent filing the petition and adjustment together." },
  "I-130 (Sibling of USC)": { forms: ["I-130"], description: "Petition only. Sibling cases are subject to visa-bulletin wait times." },
};

export interface CreateCaseInput {
  caseType: CaseType;
  petitioner: Party;
  beneficiary: Party;
  documentCount: number;
}

export type DocType = "Passport" | "Birth certificate" | "Marriage certificate" | "Tax return";
export type DocStatus = "Extracted" | "Needs review" | "Processing";

export interface ExtractedField { label: string; value: string; confidence: number }
export interface CaseDocument { id: string; name: string; type: DocType; uploadedAt: string; status: DocStatus; extracted: ExtractedField[] }
export interface FormFieldValue { id: string; label: string; value: string; confidence: number; source: string; edited?: boolean }
export interface CaseForm { formId: FormId; fields: FormFieldValue[] }
export interface EvidenceItem { id: string; label: string; required: boolean; uploaded: boolean }
export interface ReviewCheck { id: string; label: string; required: boolean; checked: boolean }
export interface ActivityEntry { id: string; at: string; actor: string; action: string }
export interface CaseDetail {
  case: Case; documents: CaseDocument[]; forms: CaseForm[]; evidence: EvidenceItem[];
  coverLetter: string; reviewChecks: ReviewCheck[]; activity: ActivityEntry[];
  approvedBy?: string; approvedAt?: string;
}

export type Role = User["role"];
export interface FirmProfile { name: string; address: string; phone: string; website: string }
export interface TeamMember { id: string; name: string; email: string; role: Role; status: "Active" | "Invited" }
