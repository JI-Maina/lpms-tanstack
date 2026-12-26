import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq, type SQL } from "drizzle-orm";
import { z } from "zod";
import db from "#/db";
import { maintenance, property, unit } from "#/db/schema";
import {
	type MaintenanceInput,
	maintenanceFormSchema,
	updateMaintenanceSchema,
} from "#/lib/schemas/maintenance";
import { propertyScopeSchema } from "#/lib/schemas/property";
import { authFnMiddleware } from "#/middlewares/auth";
import {
	getManagedProperty,
	managedBy,
	ownedBy,
	type SessionUser,
} from "./access";

function toMaintenanceValues(data: MaintenanceInput) {
	return {
		propertyId: data.propertyId,
		unitId: data.unitId || null,
		type: data.type,
		description: data.description,
		date: data.date,
		status: data.status,
		fee: data.fee === "" ? null : data.fee,
	};
}

// The user must work on the property, and the unit must be in that property
async function assertManagedLocation(
	location: { propertyId: string; unitId: string },
	currentUser: SessionUser,
) {
	await getManagedProperty(location.propertyId, currentUser);

	if (!location.unitId) return;

	const [foundUnit] = await db
		.select({ id: unit.id })
		.from(unit)
		.where(
			and(
				eq(unit.id, location.unitId),
				eq(unit.propertyId, location.propertyId),
			),
		);

	if (!foundUnit) {
		throw new Error("Unit not found in this property");
	}
}

async function getMaintenanceRecord(maintenanceId: string, access: SQL) {
	const [found] = await db
		.select({
			propertyId: maintenance.propertyId,
			deletedUnitName: maintenance.deletedUnitName,
		})
		.from(maintenance)
		.innerJoin(property, eq(maintenance.propertyId, property.id))
		.where(and(eq(maintenance.id, maintenanceId), access));

	if (!found) {
		throw new Error("Maintenance record not found");
	}

	return found;
}

// Jobs on one or all of the properties the user works on, newest first
export const getMaintenance = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(propertyScopeSchema)
	.handler(async ({ data, context }) => {
		return db
			.select({
				id: maintenance.id,
				type: maintenance.type,
				description: maintenance.description,
				date: maintenance.date,
				status: maintenance.status,
				fee: maintenance.fee,
				deletedUnitName: maintenance.deletedUnitName,
				property: { id: property.id, name: property.name },
				unit: { id: unit.id, name: unit.name },
			})
			.from(maintenance)
			.innerJoin(property, eq(maintenance.propertyId, property.id))
			.leftJoin(unit, eq(maintenance.unitId, unit.id))
			.where(
				and(
					managedBy(context.session.user),
					data.propertyId ? eq(property.id, data.propertyId) : undefined,
				),
			)
			.orderBy(desc(maintenance.date), desc(maintenance.id));
	});

export const createMaintenance = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(maintenanceFormSchema)
	.handler(async ({ data, context }) => {
		await assertManagedLocation(data, context.session.user);

		const [created] = await db
			.insert(maintenance)
			.values({ id: crypto.randomUUID(), ...toMaintenanceValues(data) })
			.returning({ id: maintenance.id });

		return created;
	});

export const updateMaintenance = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(updateMaintenanceSchema)
	.handler(async ({ data, context }) => {
		const currentUser = context.session.user;
		const found = await getMaintenanceRecord(data.id, managedBy(currentUser));
		await assertManagedLocation(data, currentUser);

		// The deleted unit's name only applies until the job is moved elsewhere
		const isSameLocation = !data.unitId && data.propertyId === found.propertyId;

		await db
			.update(maintenance)
			.set({
				...toMaintenanceValues(data),
				deletedUnitName: isSameLocation ? found.deletedUnitName : null,
			})
			.where(eq(maintenance.id, data.id));

		return { id: data.id };
	});

export const deleteMaintenance = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(z.object({ id: z.string().min(1) }))
	.handler(async ({ data, context }) => {
		await getMaintenanceRecord(data.id, ownedBy(context.session.user));
		await db.delete(maintenance).where(eq(maintenance.id, data.id));

		return { id: data.id };
	});
