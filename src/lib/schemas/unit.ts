import { z } from "zod";

export const unitTypes = [
	"bedsitter",
	"one_bedroom",
	"two_bedroom",
	"three_bedroom",
	"four_bedroom",
	"five_bedroom",
	"six_bedroom",
	"shop",
	"office",
] as const;

const moneyAmount = z
	.string()
	.trim()
	.regex(/^\d+(\.\d{1,2})?$/, "Enter an amount with up to 2 decimals");

export const createUnitSchema = z.object({
	propertyId: z.string().min(1),
	name: z
		.string()
		.trim()
		.min(1, "Unit name is required")
		.max(120, "Unit name must be 120 characters or fewer"),
	type: z.enum(unitTypes),
	deposit: moneyAmount,
	rent: moneyAmount,
	size: z
		.string()
		.trim()
		.regex(/^\d+$/, "Enter a whole number of square meters"),
});

export const updateUnitSchema = createUnitSchema
	.omit({ propertyId: true })
	.extend({
		id: z.string().min(1),
	});

export type UnitInput = z.infer<typeof createUnitSchema>;
