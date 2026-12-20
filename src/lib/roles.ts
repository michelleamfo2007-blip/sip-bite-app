export type ProfileRole = "customer" | "admin" | "super_admin";

export function isKitchenAdmin(role?: string | null) {
  return role === "admin" || role === "super_admin";
}

export function isSuperAdmin(role?: string | null) {
  return role === "super_admin";
}

export const roleLabels: Record<ProfileRole, string> = {
  customer: "Customer",
  admin: "Kitchen admin",
  super_admin: "Super admin",
};