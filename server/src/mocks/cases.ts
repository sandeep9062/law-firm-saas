import type { Case, User } from "../types";

export const mockUser: User = {
  id: "u_1", name: "Elena Martinez", email: "elena@martinezlaw.example", firmName: "Martinez Immigration Law", role: "Attorney",
};

export const mockCases: Case[] = [
  { id: "c_1001", clientName: "Amara Okafor", caseType: "I-130 + I-485 (Spouse of USC)", status: "Attorney Review", deadline: "2027-01-08", progress: 82,
    petitioner: { fullName: "Daniel Brooks", dateOfBirth: "1988-03-14", countryOfBirth: "United States" },
    beneficiary: { fullName: "Amara Okafor", dateOfBirth: "1990-07-22", countryOfBirth: "Nigeria" },
    forms: ["I-130", "I-485", "I-765", "I-864"], assignedTo: "Elena Martinez", createdAt: "2026-10-02" },
  { id: "c_1002", clientName: "Luis Hernández", caseType: "I-130 + I-485 (Spouse of USC)", status: "AI Draft", deadline: "2027-01-20", progress: 58,
    petitioner: { fullName: "Maria Hernández", dateOfBirth: "1985-11-02", countryOfBirth: "United States" },
    beneficiary: { fullName: "Luis Hernández", dateOfBirth: "1983-05-30", countryOfBirth: "Mexico" },
    forms: ["I-130", "I-485", "I-765", "I-864"], assignedTo: "Elena Martinez", createdAt: "2026-10-18" },
  { id: "c_1003", clientName: "Priya Nair", caseType: "I-130 (Spouse of USC)", status: "Documents", deadline: "2027-02-03", progress: 35,
    petitioner: { fullName: "Samuel Reed", dateOfBirth: "1991-09-09", countryOfBirth: "United States" },
    beneficiary: { fullName: "Priya Nair", dateOfBirth: "1993-01-17", countryOfBirth: "India" },
    forms: ["I-130"], assignedTo: "James Whitfield", createdAt: "2026-11-05" },
  { id: "c_1004", clientName: "Chen Wei", caseType: "I-130 + I-485 (Parent of USC)", status: "Ready to File", deadline: "2026-12-19", progress: 100,
    petitioner: { fullName: "Grace Chen", dateOfBirth: "1979-04-25", countryOfBirth: "United States" },
    beneficiary: { fullName: "Chen Wei", dateOfBirth: "1952-12-01", countryOfBirth: "China" },
    forms: ["I-130", "I-485", "I-765", "I-864"], assignedTo: "Elena Martinez", createdAt: "2026-09-12" },
  { id: "c_1005", clientName: "Olga Petrova", caseType: "I-130 (Sibling of USC)", status: "Intake", deadline: "2027-03-01", progress: 10,
    petitioner: { fullName: "Nikolai Petrov", dateOfBirth: "1976-06-18", countryOfBirth: "United States" },
    beneficiary: { fullName: "Olga Petrova", dateOfBirth: "1980-02-11", countryOfBirth: "Ukraine" },
    forms: ["I-130"], assignedTo: "James Whitfield", createdAt: "2026-12-04" },
];
