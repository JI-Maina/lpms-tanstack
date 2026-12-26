import { createServerFn } from "@tanstack/react-start";
import { and, eq, type SQL } from "drizzle-orm";
import { z } from "zod";
import db from "#/db";
import { maintenance, property, unit } from "#/db/schema";
import { createUnitSchema, updateUnitSchema } from "#/lib/schemas/unit";
import { authFnMiddleware } from "#/middlewares/auth";
import { getManagedProperty, managedBy, ownedBy } from "./access";
import { toDeleteError } from "./delete-errors";

async function getUnit(unitId: string, access: SQL) {
	const [found] = await db
		.select({
			id: unit.id,
			name: unit.name,
			rent: unit.rent,
			deposit: unit.deposit,
		})
		.from(unit)
		.innerJoin(property, eq(unit.propertyId, property.id))
		.where(and(eq(unit.id, unitId), access));

	if (!found) {
		throw new Error("Unit not found");
	}

	return found;
}

export const createUnit = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(createUnitSchema)
	.handler(async ({ data, context }) => {
		await getManagedProperty(data.propertyId, context.session.user);

		const [created] = await db
			.insert(unit)
			.values({
				id: crypto.randomUUID(),
				name: data.name,
				type: data.type,
				deposit: data.deposit,
				rent: data.rent,
				size: data.size,
				propertyId: data.propertyId,
			})
			.returning();

		return created;
	});

export const updateUnit = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(updateUnitSchema)
	.handler(async ({ data, context }) => {
		const currentUser = context.session.user;
		const found = await getUnit(data.id, managedBy(currentUser));

		if (
			currentUser.role === "caretaker" &&
			(Number(data.rent) !== Number(found.rent) ||
				Number(data.deposit) !== Number(found.deposit))
		) {
			throw new Error(
				"Only the property's owner can change the rent or deposit",
			);
		}

		const [updated] = await db
			.update(unit)
			.set({
				name: data.name,
				type: data.type,
				deposit: data.deposit,
				rent: data.rent,
				size: data.size,
			})
			.where(eq(unit.id, data.id))
			.returning();

		return updated;
	});

export const deleteUnit = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(z.object({ id: z.string().min(1) }))
	.handler(async ({ data, context }) => {
		const found = await getUnit(data.id, ownedBy(context.session.user));

		// The unit's maintenance jobs are kept, with the name of the unit they were for
		try {
			await db.transaction(async (tx) => {
				await tx
					.update(maintenance)
					.set({ deletedUnitName: found.name })
					.where(eq(maintenance.unitId, data.id));

				await tx.delete(unit).where(eq(unit.id, data.id));
			});
		} catch (error) {
			throw toDeleteError(error, "unit");
		}

		return { id: data.id };
	});
