import { createServerFn } from "@tanstack/react-start";
import { and, asc, eq, inArray, isNull, ne, or } from "drizzle-orm";
import { z } from "zod";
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
import {
	getManagedProperty,
	managedBy,
	ownedBy,
	type SessionUser,
} from "./access";
import { assertEmailCanChange, createPersonUser } from "./user-checks";

// The tenants someone can see and edit. The query must join the tenant's unit
// and its property. A tenant's creator is always the property's owner, even when
// a caretaker added them, so the owner can see them before they have a unit
function visibleTenants(currentUser: SessionUser) {
	if (currentUser.role !== "caretaker") {
		return or(eq(tenant.creatorId, currentUser.id), ownedBy(currentUser));
	}

	const owners = db
		.select({ id: property.ownerId })
		.from(property)
		.where(managedBy(currentUser));

	return or(
		managedBy(currentUser),
		and(isNull(unit.id), inArray(tenant.creatorId, owners)),
	);
}

async function getVacantUnit(unitId: string, currentUser: SessionUser) {
	const [found] = await db
		.select({ tenantId: unit.tenantId, ownerId: property.ownerId })
		.from(unit)
		.innerJoin(property, eq(unit.propertyId, property.id))
		.where(and(eq(unit.id, unitId), managedBy(currentUser)));

	if (!found) {
		throw new Error("Unit not found");
	}

	if (found.tenantId) {
		throw new Error("This unit already has a tenant");
	}

	return found;
}

// Only fills a unit that is still vacant, so two requests can't overwrite each other
async function fillVacantUnit(
	connection: Pick<Transaction, "update">,
	unitId: string,
	tenantId: string,
) {
	const [updated] = await connection
		.update(unit)
		.set({ tenantId })
		.where(and(eq(unit.id, unitId), isNull(unit.tenantId)))
		.returning({ id: unit.id });

	if (!updated) {
		throw new Error("This unit already has a tenant");
	}
}

// For an admin, every tenant, and for an owner, all of theirs. For a caretaker,
// the ones living on their properties, and the owner's tenants without a unit.
// With a property, only the tenants living there
export const getTenants = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(propertyScopeSchema)
	.handler(async ({ data, context }) => {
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
					visibleTenants(context.session.user),
					data.propertyId ? eq(property.id, data.propertyId) : undefined,
				),
			)
			.orderBy(asc(user.name));
	});

// Tenants who can be added to a unit on the property, with the units they have
export const getAvailableTenants = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(z.object({ propertyId: z.string().min(1) }))
	.handler(async ({ data, context }) => {
		const currentUser = context.session.user;
		const { ownerId } = await getManagedProperty(data.propertyId, currentUser);

		const rows = await db
			.select({
				id: tenant.id,
				idNumber: tenant.idNumber,
				name: user.name,
				email: user.email,
				phoneNumber: user.phoneNumber,
				unitName: unit.name,
				propertyName: property.name,
			})
			.from(tenant)
			.innerJoin(user, eq(tenant.userId, user.id))
			.leftJoin(unit, eq(unit.tenantId, tenant.id))
			.leftJoin(property, eq(unit.propertyId, property.id))
			.where(and(eq(tenant.creatorId, ownerId), visibleTenants(currentUser)))
			.orderBy(asc(user.name), asc(property.name), asc(unit.name));

		// There is a row for each of their units
		type Person = Omit<(typeof rows)[number], "unitName" | "propertyName">;
		const tenants = new Map<
			string,
			Person & { units: { name: string; propertyName: string }[] }
		>();

		for (const { unitName, propertyName, ...person } of rows) {
			const found = tenants.get(person.id) ?? { ...person, units: [] };
			tenants.set(person.id, found);

			if (unitName && propertyName) {
				found.units.push({ name: unitName, propertyName });
			}
		}

		return [...tenants.values()];
	});

// A tenant can be in more than one unit
export const assignTenantToUnit = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(assignTenantSchema)
	.handler(async ({ data, context }) => {
		const currentUser = context.session.user;
		const { ownerId } = await getVacantUnit(data.unitId, currentUser);

		const [found] = await db
			.select({ id: tenant.id })
			.from(tenant)
			.leftJoin(unit, eq(unit.tenantId, tenant.id))
			.leftJoin(property, eq(unit.propertyId, property.id))
			.where(
				and(
					eq(tenant.id, data.tenantId),
					eq(tenant.creatorId, ownerId),
					visibleTenants(currentUser),
				),
			)
			.limit(1);

		if (!found) {
			throw new Error("Tenant not found");
		}

		await fillVacantUnit(db, data.unitId, data.tenantId);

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
			.where(and(eq(unit.id, data.unitId), managedBy(context.session.user)));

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
		const currentUser = context.session.user;
		// Also stops anyone who doesn't work on a property from adding tenants
		const { ownerId } = data.unitId
			? await getVacantUnit(data.unitId, currentUser)
			: await getManagedProperty(data.propertyId, currentUser);

		if (data.idNumber) {
			const [existingId] = await db
				.select({ id: tenant.id })
				.from(tenant)
				.where(eq(tenant.idNumber, data.idNumber));

			if (existingId) {
				throw new Error("A tenant with this ID number already exists");
			}
		}

		const tenantId = crypto.randomUUID();

		await db.transaction(async (tx) => {
			const userId = await createPersonUser(tx, {
				name: data.name,
				email: data.email,
				phoneNumber: data.phoneNumber,
				role: "tenant",
			});

			await tx.insert(tenant).values({
				id: tenantId,
				userId,
				idNumber: data.idNumber === "" ? null : data.idNumber,
				nokFirstName: data.nokFirstName,
				nokLastName: data.nokLastName,
				nokPhoneNo: data.nokPhoneNo,
				creatorId: ownerId,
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
		const [found] = await db
			.select({ userId: user.id, email: user.email })
			.from(tenant)
			.innerJoin(user, eq(tenant.userId, user.id))
			.leftJoin(unit, eq(unit.tenantId, tenant.id))
			.leftJoin(property, eq(unit.propertyId, property.id))
			.where(and(eq(tenant.id, data.id), visibleTenants(context.session.user)))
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
