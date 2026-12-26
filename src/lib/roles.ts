export type UserRole = "caretaker" | "tenant" | "owner" | "admin";

export const roleLabels: Record<UserRole, string> = {
	caretaker: "Caretaker",
	tenant: "Tenant",
	owner: "Owner or agent",
	admin: "Admin",
};

// Who can own properties. Caretakers work on the ones they are assigned to, where
// they add and update things, but only owners delete them or see statements
export function canManageProperties(role: string | null | undefined) {
	return role === "owner" || role === "admin";
}

const tenantPages = ["invoices", "payments", "statements"];
const ownerPages = ["caretakers", "statements"];

// The pages under /dashboard/$propertyId, by the last part of their URL. The
// property's own page has none. Tenants only see their own records on theirs
export function canOpenPage(role: string | null | undefined, page: string) {
	if (role === "tenant") return tenantPages.includes(page);

	return canManageProperties(role) || !ownerPages.includes(page);
}
