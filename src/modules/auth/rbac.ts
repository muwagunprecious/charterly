import type { UserRole } from "@prisma/client";

export const ROLE_PERMISSIONS: Record<UserRole, readonly string[]> = {
  BUYER: [
    "listings:read_public",
    "listings:shortlist",
    "listings:compare",
    "nda:request",
    "nda:sign",
    "dataroom:read_authorized",
    "offers:create",
    "offers:withdraw",
    "offers:negotiate",
    "jobs:apply",
  ],
  SELLER: [
    "listings:read_public",
    "listings:create",
    "listings:update_own",
    "nda:review_own",
    "nda:revoke_own",
    "dataroom:manage_own",
    "offers:review_own",
    "offers:negotiate",
    "jobs:post_own",
    "jobs:manage_own",
  ],
  PROFESSIONAL: [
    "listings:read_public",
    "jobs:post_own",
    "jobs:manage_own",
    "jobs:apply",
  ],
  ADMIN: [
    "listings:read_public",
    "listings:read_confidential",
    "listings:verify",
    "listings:moderate",
    "users:manage",
    "countries:manage",
    "regulators:manage",
    "categories:manage",
    "nda:monitor",
    "dataroom:audit",
    "offers:monitor",
    "jobs:moderate",
    "audit:read",
    "reports:export",
    "settings:manage",
  ],
};

export function hasPermission(role: UserRole, permission: string): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function canAccessDashboard(role: UserRole, dashboard: "buyer" | "seller" | "professional" | "admin"): boolean {
  if (role === "ADMIN") return true;
  if (dashboard === "buyer") return role === "BUYER";
  if (dashboard === "seller") return role === "SELLER";
  if (dashboard === "professional") return role === "PROFESSIONAL" || role === "SELLER";
  return false;
}
