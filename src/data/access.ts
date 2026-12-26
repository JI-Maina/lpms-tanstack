import { and, eq, inArray, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import db from "#/db";
import { invoice, payment, property, tenant, unit, user } from "#/db/schema";

// Server only: call these from inside server function handlers

export type SessionUser = { id: string; role?: string | null };

// Whoever recorded a bill, invoice or payment. "user" is already the tenant
export const recorder = alias(user, "recorder");

// The properties someone works on: the ones a caretaker looks after, or an
// owner's own. For seeing, adding and updating things. Deleting, changing
// payments and the property itself are only for owners: use ownedBy there
export function managedBy(currentUser: SessionUser) {
	return currentUser.role === "caretaker"
		? eq(property.caretakerId, currentUser.id)
		: ownedBy(currentUser);
}

// Admins run the platform, so they can do what an owner can on every property
export function ownedBy({ id, role }: SessionUser) {
	return role === "admin" ? sql`true` : eq(property.ownerId, id);
}

// The invoices and payments someone can see: a tenant's own, or everyone's on the
// properties they work on. The query must join the tenant and property
export function canSeeRecord(currentUser: SessionUser) {
	return currentUser.role === "tenant"
		? eq(tenant.userId, currentUser.id)
		: managedBy(currentUser);
}

// The properties someone can see the name and payment details of. For tenants,
// the ones they live on or have records on. Never use it for people or money, or
// tenants would see their neighbours'
export function canSeeProperty(currentUser: SessionUser) {
	if (currentUser.role !== "tenant") return managedBy(currentUser);

	const isMine = eq(tenant.userId, currentUser.id);

	return or(
		inArray(
			property.id,
			db
				.select({ id: unit.propertyId })
				.from(unit)
				.innerJoin(tenant, eq(unit.tenantId, tenant.id))
				.where(isMine),
		),
		inArray(
			property.id,
			db
				.select({ id: unit.propertyId })
				.from(invoice)
				.innerJoin(unit, eq(invoice.unitId, unit.id))
				.innerJoin(tenant, eq(invoice.tenantId, tenant.id))
				.where(isMine),
		),
		inArray(
			property.id,
			db
				.select({ id: unit.propertyId })
				.from(payment)
				.innerJoin(unit, eq(payment.unitId, unit.id))
				.innerJoin(tenant, eq(payment.tenantId, tenant.id))
				.where(isMine),
		),
	);
}

// Who recorded something is for the people who work on the property
export function getRecorderColumn({ role }: SessionUser) {
	return role === "tenant" ? sql<string | null>`null` : recorder.name;
}

export async function getManagedProperty(
	propertyId: string,
	currentUser: SessionUser,
) {
	const [found] = await db
		.select({ id: property.id, ownerId: property.ownerId })
		.from(property)
		.where(and(eq(property.id, propertyId), managedBy(currentUser)));

	if (!found) {
		throw new Error("Property not found");
	}

	return found;
}
