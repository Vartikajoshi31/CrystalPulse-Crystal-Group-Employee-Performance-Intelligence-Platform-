import { AuthUser } from "@/types";

export const DEMO_USERS: Record<string, { password: string; user: AuthUser }> = {
  "manager@crystalgroup.com": {
    password: "manager123",
    user: {
      id: "10000000-0000-0000-0000-000000000001",
      email: "manager@crystalgroup.com",
      full_name: "Vikram Mehta",
      role: "manager",
      employee_code: "CG-001",
      department: "Operations",
      designation: "Director of Operations",
    },
  },
  "employee@crystalgroup.com": {
    password: "employee123",
    user: {
      id: "10000000-0000-0000-0000-000000000002",
      email: "employee@crystalgroup.com",
      full_name: "Aarav Sharma",
      role: "employee",
      employee_code: "CG-002",
      department: "Engineering",
      designation: "Senior Full-Stack Engineer",
    },
  },
};

export function authenticateDemoUser(
  email: string,
  password: string
): AuthUser | null {
  const normalized = email.trim().toLowerCase();
  const record = DEMO_USERS[normalized];
  if (!record || record.password !== password) {
    return null;
  }
  return record.user;
}
