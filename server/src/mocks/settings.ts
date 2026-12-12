import type { FirmProfile, TeamMember } from "../types";

export const mockFirm: FirmProfile = {
  name: "Martinez Immigration Law", address: "120 W Madison St, Suite 900, Chicago, IL 60602", phone: "(312) 555-0148", website: "https://martinezlaw.example",
};

export const mockTeam: TeamMember[] = [
  { id: "u_1", name: "Elena Martinez", email: "elena@martinezlaw.example", role: "Attorney", status: "Active" },
  { id: "u_2", name: "James Whitfield", email: "james@martinezlaw.example", role: "Paralegal", status: "Active" },
  { id: "u_3", name: "Dana Cho", email: "dana@martinezlaw.example", role: "Admin", status: "Invited" },
];
