import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import db from "#/db";
import { property } from "#/db/schema";
import { auth } from "#/lib/auth";

export const createPropertySchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Property name is required")
		.max(100, "Property name must be 100 characters or fewer"),
});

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
		const session = await auth.api.getSession({ headers: getRequestHeaders() });

		if (!session) {
			throw new Error("You must be logged in to add a property");
		}

		const [created] = await db
			.insert(property)
			.values({
				id: crypto.randomUUID(),
				name: data.name,
				ownerId: session.user.id,
			})
			.returning();

		return created;
	});

export const updateProperty = createServerFn({ method: "POST" })
	.validator(createPropertySchema.extend({ id: z.string().min(1) }))
	.handler(async ({ data }) => {
		const session = await auth.api.getSession({ headers: getRequestHeaders() });

		if (!session) {
			throw new Error("You must be logged in to edit a property");
		}

		const [updated] = await db
			.update(property)
			.set({ name: data.name })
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
		const session = await auth.api.getSession({ headers: getRequestHeaders() });

		if (!session) {
			throw new Error("You must be logged in to delete a property");
		}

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
