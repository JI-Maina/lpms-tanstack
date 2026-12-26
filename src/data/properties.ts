import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import db from "#/db";
import { property } from "#/db/schema";
import { auth } from "#/lib/auth";

export const propertyTypes = [
	"apartment",
	"house",
	"commercial",
	"mixed",
] as const;

export const createPropertySchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Property name is required")
		.max(250, "Property name must be 250 characters or fewer"),
	lrl: z
		.string()
		.trim()
		.min(1, "Land reference is required")
		.max(250, "Land reference must be 250 characters or fewer"),
	type: z.enum(propertyTypes),
	floors: z
		.string()
		.trim()
		.refine(
			(value) => value === "" || (/^\d+$/.test(value) && Number(value) >= 0),
			"Enter a whole number of floors",
		),
	units: z
		.string()
		.trim()
		.regex(/^[1-9]\d*$/, "Enter at least 1 unit"),
	waterRatePerUnit: z
		.string()
		.trim()
		.refine(
			(value) => value === "" || /^\d+(\.\d{1,2})?$/.test(value),
			"Enter an amount with up to 2 decimals",
		),
});

export type PropertyInput = z.infer<typeof createPropertySchema>;

function toPropertyValues(data: PropertyInput) {
	return {
		name: data.name,
		lrl: data.lrl,
		type: data.type,
		floors: data.floors === "" ? null : Number(data.floors),
		units: Number(data.units),
		waterRatePerUnit:
			data.waterRatePerUnit === "" ? null : data.waterRatePerUnit,
	};
}

async function requireSession() {
	const session = await auth.api.getSession({ headers: getRequestHeaders() });

	if (!session) {
		throw new Error("You must be logged in");
	}

	return session;
}

export const getProperties = createServerFn({ method: "GET" }).handler(
	async () => {
		const session = await auth.api.getSession({ headers: getRequestHeaders() });

		if (!session) {
			return [];
		}

		return db
			.select()
			.from(property)
			.where(eq(property.ownerId, session.user.id));
	},
);

export const createProperty = createServerFn({ method: "POST" })
	.validator(createPropertySchema)
	.handler(async ({ data }) => {
		const session = await requireSession();

		const [created] = await db
			.insert(property)
			.values({
				id: crypto.randomUUID(),
				...toPropertyValues(data),
				ownerId: session.user.id,
			})
			.returning();

		return created;
	});

export const updateProperty = createServerFn({ method: "POST" })
	.validator(createPropertySchema.extend({ id: z.string().min(1) }))
	.handler(async ({ data }) => {
		const session = await requireSession();

		const [updated] = await db
			.update(property)
			.set(toPropertyValues(data))
			.where(
				and(eq(property.id, data.id), eq(property.ownerId, session.user.id)),
			)
			.returning();

		if (!updated) {
			throw new Error("Property not found");
		}

		return updated;
	});

export const deleteProperty = createServerFn({ method: "POST" })
	.validator(z.object({ id: z.string().min(1) }))
	.handler(async ({ data }) => {
		const session = await requireSession();

		const [deleted] = await db
			.delete(property)
			.where(
				and(eq(property.id, data.id), eq(property.ownerId, session.user.id)),
			)
			.returning({ id: property.id });

		if (!deleted) {
			throw new Error("Property not found");
		}

		return deleted;
	});
