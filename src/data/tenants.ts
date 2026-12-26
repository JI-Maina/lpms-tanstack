import { createServerFn } from "@tanstack/react-start";
import { and, asc, eq, isNull, ne, or } from "drizzle-orm";
import db from "#/db";
import { property, tenant, unit, user } from "#/db/schema";
import type { Transaction } from "#/db/transaction";
import { propertyScopeSchema } from "#/lib/schemas/property";
import {
	assignTenantSchema,
	createTenantSchema,
	removeTenantSchema,
	updateTenantSchema,
} from "#/lib/schemas/tenant";
import { authFnMiddleware } from "#/middlewares/auth";
import { assertEmailAvailable, assertEmailCanChange } from "./user-checks";

async function assertOwnedVacantUnit(unitId: string, ownerId: string) {
	const [found] = await db
		.select({ tenantId: unit.tenantId })
		.from(unit)
		.innerJoin(property, eq(unit.propertyId, property.id))
		.where(and(eq(unit.id, unitId), eq(property.ownerId, ownerId)));

	if (!found) {
		throw new Error("Unit not found");
	}

	if (found.tenantId) {
		throw new Error("This unit already has a tenant");
	}
}

// Only fills a unit that is still vacant, so two requests can't overwrite each other
async function fillVacantUnit(
	tx: Transaction,
	unitId: string,
	tenantId: string,
) {
	const [updated] = await tx
		.update(unit)
		.set({ tenantId })
		.where(and(eq(unit.id, unitId), isNull(unit.tenantId)))
		.returning({ id: unit.id });

	if (!updated) {
		throw new Error("This unit already has a tenant");
	}
}

// Tenants the signed-in user created, plus anyone living in one of their units.
// With a property, only the tenants living there
export const getTenants = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(propertyScopeSchema)
	.handler(async ({ data, context }) => {
		const userId = context.session.user.id;

		return db
			.select({
				id: tenant.id,
				idNumber: tenant.idNumber,
				name: user.name,
				email: user.email,
				phoneNumber: user.phoneNumber,
				nokFirstName: tenant.nokFirstName,
				nokLastName: tenant.nokLastName,
				nokPhoneNo: tenant.nokPhoneNo,
				unit: { id: unit.id, name: unit.name },
				property: { id: property.id, name: property.name },
			})
			.from(tenant)
			.innerJoin(user, eq(tenant.userId, user.id))
			.leftJoin(unit, eq(unit.tenantId, tenant.id))
			.leftJoin(property, eq(unit.propertyId, property.id))
			.where(
				and(
					or(eq(tenant.creatorId, userId), eq(property.ownerId, userId)),
					data.propertyId ? eq(property.id, data.propertyId) : undefined,
				),
			)
			.orderBy(asc(user.name));
	});

// Tenants created by the signed-in user who are not in any unit
export const getAvailableTenants = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.handler(async ({ context }) => {
		return db
			.select({
				id: tenant.id,
				idNumber: tenant.idNumber,
				name: user.name,
				email: user.email,
				phoneNumber: user.phoneNumber,
			})
			.from(tenant)
			.innerJoin(user, eq(tenant.userId, user.id))
			.leftJoin(unit, eq(unit.tenantId, tenant.id))
			.where(
				and(eq(tenant.creatorId, context.session.user.id), isNull(unit.id)),
			)
			.orderBy(asc(user.name));
	});

export const assignTenantToUnit = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(assignTenantSchema)
	.handler(async ({ data, context }) => {
		const userId = context.session.user.id;
		await assertOwnedVacantUnit(data.unitId, userId);

		await db.transaction(async (tx) => {
			// Lock the tenant so they can't be added to two units at once
			const [found] = await tx
				.select({ id: tenant.id })
				.from(tenant)
				.where(and(eq(tenant.id, data.tenantId), eq(tenant.creatorId, userId)))
				.for("update");

			if (!found) {
				throw new Error("Tenant not found");
			}

			const [occupied] = await tx
				.select({ id: unit.id })
				.from(unit)
				.where(eq(unit.tenantId, data.tenantId))
				.limit(1);

			if (occupied) {
				throw new Error("This tenant is already in a unit");
			}

			await fillVacantUnit(tx, data.unitId, data.tenantId);
		});

		return { id: data.tenantId, unitId: data.unitId };
	});

// Only empties the unit: the tenant and their payment history are kept
export const removeTenantFromUnit = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(removeTenantSchema)
	.handler(async ({ data, context }) => {
		const [found] = await db
			.select({ id: unit.id })
			.from(unit)
			.innerJoin(property, eq(unit.propertyId, property.id))
			.where(
				and(
					eq(unit.id, data.unitId),
					eq(property.ownerId, context.session.user.id),
				),
			);

		if (!found) {
			throw new Error("Unit not found");
		}

		// Matching the tenant stops an outdated page from removing someone else
		const [updated] = await db
			.update(unit)
			.set({ tenantId: null })
			.where(and(eq(unit.id, data.unitId), eq(unit.tenantId, data.tenantId)))
			.returning({ id: unit.id });

		if (!updated) {
			throw new Error("This tenant is no longer in this unit");
		}

		return { id: data.tenantId, unitId: data.unitId };
	});

export const createTenant = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(createTenantSchema)
	.handler(async ({ data, context }) => {
		if (data.unitId) {
			await assertOwnedVacantUnit(data.unitId, context.session.user.id);
		}

		await assertEmailAvailable(data.email);

		if (data.idNumber) {
			const [existingId] = await db
				.select({ id: tenant.id })
				.from(tenant)
				.where(eq(tenant.idNumber, data.idNumber));

			if (existingId) {
				throw new Error("A tenant with this ID number already exists");
			}
		}

		const now = new Date();
		const userId = crypto.randomUUID();
		const tenantId = crypto.randomUUID();

		await db.transaction(async (tx) => {
			await tx.insert(user).values({
				id: userId,
				name: data.name,
				email: data.email,
				emailVerified: false,
				phoneNumber: data.phoneNumber,
				role: "tenant",
				createdAt: now,
				updatedAt: now,
			});

			await tx.insert(tenant).values({
				id: tenantId,
				userId,
				idNumber: data.idNumber === "" ? null : data.idNumber,
				nokFirstName: data.nokFirstName,
				nokLastName: data.nokLastName,
				nokPhoneNo: data.nokPhoneNo,
				creatorId: context.session.user.id,
			});

			if (data.unitId) {
				await fillVacantUnit(tx, data.unitId, tenantId);
			}
		});

		return { id: tenantId };
	});

export const updateTenant = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(updateTenantSchema)
	.handler(async ({ data, context }) => {
		const ownerId = context.session.user.id;

		// Same access rule as the tenants list
		const [found] = await db
			.select({ userId: user.id, email: user.email })
			.from(tenant)
			.innerJoin(user, eq(tenant.userId, user.id))
			.leftJoin(unit, eq(unit.tenantId, tenant.id))
			.leftJoin(property, eq(unit.propertyId, property.id))
			.where(
				and(
					eq(tenant.id, data.id),
					or(eq(tenant.creatorId, ownerId), eq(property.ownerId, ownerId)),
				),
			)
			.limit(1);

		if (!found) {
			throw new Error("Tenant not found");
		}

		await assertEmailCanChange(found, data.email);

		if (data.idNumber) {
			const [existingId] = await db
				.select({ id: tenant.id })
				.from(tenant)
				.where(and(eq(tenant.idNumber, data.idNumber), ne(tenant.id, data.id)));

			if (existingId) {
				throw new Error("A tenant with this ID number already exists");
			}
		}

		const now = new Date();

		await db.transaction(async (tx) => {
			await tx
				.update(user)
				.set({
					name: data.name,
					email: data.email,
					phoneNumber: data.phoneNumber,
					updatedAt: now,
				})
				.where(eq(user.id, found.userId));

			await tx
				.update(tenant)
				.set({
					idNumber: data.idNumber === "" ? null : data.idNumber,
					nokFirstName: data.nokFirstName,
					nokLastName: data.nokLastName,
					nokPhoneNo: data.nokPhoneNo,
					updatedAt: now,
				})
				.where(eq(tenant.id, data.id));
		});

		return { id: data.id };
	});
