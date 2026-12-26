import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq } from "drizzle-orm";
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

// The property must belong to the user, and the unit must be in that property
async function assertOwnedLocation(
	location: { propertyId: string; unitId: string },
	ownerId: string,
) {
	const [ownedProperty] = await db
		.select({ id: property.id })
		.from(property)
		.where(
			and(eq(property.id, location.propertyId), eq(property.ownerId, ownerId)),
		);

	if (!ownedProperty) {
		throw new Error("Property not found");
	}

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

async function getOwnedMaintenance(maintenanceId: string, ownerId: string) {
	const [found] = await db
		.select({
			propertyId: maintenance.propertyId,
			deletedUnitName: maintenance.deletedUnitName,
		})
		.from(maintenance)
		.innerJoin(property, eq(maintenance.propertyId, property.id))
		.where(
			and(eq(maintenance.id, maintenanceId), eq(property.ownerId, ownerId)),
		);

	if (!found) {
		throw new Error("Maintenance record not found");
	}

	return found;
}

// Jobs on one or all of the signed-in user's properties, newest first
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
					eq(property.ownerId, context.session.user.id),
					data.propertyId ? eq(property.id, data.propertyId) : undefined,
				),
			)
			.orderBy(desc(maintenance.date), desc(maintenance.id));
	});

export const createMaintenance = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(maintenanceFormSchema)
	.handler(async ({ data, context }) => {
		await assertOwnedLocation(data, context.session.user.id);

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
		const ownerId = context.session.user.id;
		const found = await getOwnedMaintenance(data.id, ownerId);
		await assertOwnedLocation(data, ownerId);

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
		await getOwnedMaintenance(data.id, context.session.user.id);
		await db.delete(maintenance).where(eq(maintenance.id, data.id));

		return { id: data.id };
	});
