import { createServerFn } from "@tanstack/react-start";
import { and, asc, count, eq, getColumns } from "drizzle-orm";
import { z } from "zod";
import db from "#/db";
import { property, unit } from "#/db/schema";
import {
	createPropertySchema,
	type PropertyInput,
} from "#/lib/schemas/property";
import { authFnMiddleware } from "#/middlewares/auth";
import { toDeleteError } from "./delete-errors";

function toPropertyValues(data: PropertyInput) {
	return {
		name: data.name,
		lrl: data.lrl,
		type: data.type,
		floors: data.floors === "" ? null : Number(data.floors),
		waterRatePerUnit:
			data.waterRatePerUnit === "" ? null : data.waterRatePerUnit,
	};
}

export const getProperties = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.handler(async ({ context }) => {
		return db
			.select({ ...getColumns(property), units: count(unit.id) })
			.from(property)
			.leftJoin(unit, eq(unit.propertyId, property.id))
			.where(eq(property.ownerId, context.session.user.id))
			.groupBy(property.id)
			.orderBy(asc(property.name));
	});

const personColumns = {
	id: true,
	name: true,
	email: true,
	phoneNumber: true,
	image: true,
} as const;

export const getProperty = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(z.object({ id: z.string().min(1) }))
	.handler(async ({ data, context }) => {
		const found = await db.query.property.findFirst({
			where: {
				id: data.id,
				ownerId: context.session.user.id,
			},
			with: {
				caretaker: {
					columns: personColumns,
				},
				unitList: {
					with: {
						tenant: {
							with: {
								user: {
									columns: personColumns,
								},
							},
						},
					},
				},
			},
		});

		if (!found) {
			throw new Error("Property not found");
		}

		const { unitList, ...propertyDetails } = found;

		return {
			...propertyDetails,
			units: unitList,
		};
	});

export const createProperty = createServerFn({ method: "POST" })
	.validator(createPropertySchema)
	.middleware([authFnMiddleware])
	.handler(async ({ data, context }) => {
		const [created] = await db
			.insert(property)
			.values({
				id: crypto.randomUUID(),
				...toPropertyValues(data),
				ownerId: context.session.user.id,
			})
			.returning();

		return created;
	});

export const updateProperty = createServerFn({ method: "POST" })
	.validator(createPropertySchema.extend({ id: z.string().min(1) }))
	.middleware([authFnMiddleware])
	.handler(async ({ data, context }) => {
		const [updated] = await db
			.update(property)
			.set(toPropertyValues(data))
			.where(
				and(
					eq(property.id, data.id),
					eq(property.ownerId, context.session.user.id),
				),
			)
			.returning();

		if (!updated) {
			throw new Error("Property not found");
		}

		return updated;
	});

export const deleteProperty = createServerFn({ method: "POST" })
	.validator(z.object({ id: z.string().min(1) }))
	.middleware([authFnMiddleware])
	.handler(async ({ data, context }) => {
		const [deleted] = await db
			.delete(property)
			.where(
				and(
					eq(property.id, data.id),
					eq(property.ownerId, context.session.user.id),
				),
			)
			.returning({ id: property.id })
			.catch((error) => {
				throw toDeleteError(error, "property");
			});

		if (!deleted) {
			throw new Error("Property not found");
		}

		return deleted;
	});
