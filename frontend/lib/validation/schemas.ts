import { z } from "zod";

export const CASE_VOLUMES = {
  "1–5": "1–5",
  "6–15": "6–15",
  "16–30": "16–30",
  "31+": "31+",
} as const;

export const pilotSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  firmName: z.string().trim().min(2, "Enter your firm name"),
  email: z.string().trim().email("Enter a valid email address"),
  casesPerMonth: z.enum(CASE_VOLUMES, "Select an approximate volume"),
});
export type PilotInput = z.infer<typeof pilotSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  firmName: z.string().trim().min(2, "Enter your firm name"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Use at least 8 characters"),
});
export type SignUpInput = z.infer<typeof signUpSchema>;

import { CASE_TYPES } from "@/types";

const today = () => new Date().toISOString().slice(0, 10);
const dob = z.string().min(1, "Enter a date of birth").refine((v) => v <= today(), "Date of birth must be in the past");
const name = z.string().trim().min(2, "Enter a full legal name");
const country = z.string().trim().min(2, "Enter a country of birth");
const optionalEmail = z.string().trim().email("Enter a valid email address").or(z.literal(""));

export const newCaseSchema = z.object({
  caseType: z.enum(CASE_TYPES, "Choose a case type to continue"),
  petitionerName: name, petitionerDob: dob, petitionerCountry: country, petitionerEmail: optionalEmail,
  beneficiaryName: name, beneficiaryDob: dob, beneficiaryCountry: country, beneficiaryEmail: optionalEmail,
});
export type NewCaseInput = z.infer<typeof newCaseSchema>;

const ROLES = {
  Attorney: "Attorney",
  Paralegal: "Paralegal",
  Admin: "Admin",
} as const;
export { ROLES };

export const firmProfileSchema = z.object({
  name: z.string().trim().min(2, "Enter your firm name"),
  address: z.string().trim().min(5, "Enter your firm’s address"),
  phone: z.string().trim().regex(/^[\d\s()+.-]{7,20}$/, "Enter a valid phone number"),
  website: z.string().trim().url("Enter a full URL, e.g. https://example.com").or(z.literal("")),
});
export type FirmProfileInput = z.infer<typeof firmProfileSchema>;

export const inviteSchema = z.object({
  name: z.string().trim().min(2, "Enter their name"),
  email: z.string().trim().email("Enter a valid email address"),
  role: z.enum(ROLES),
});
export type InviteInput = z.infer<typeof inviteSchema>;
