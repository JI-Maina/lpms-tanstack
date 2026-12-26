import { z } from "zod";

export const billTypes = ["water", "garbage", "parking"] as const;
// Water bills aren't typed in: they come from meter readings
export const manualBillTypes = ["garbage", "parking"] as const;

export type BillType = (typeof billTypes)[number];

export const billTypeLabels: Record<BillType, string> = {
	water: "Water",
	garbage: "Garbage",
	parking: "Parking",
};

export const billFormSchema = z.object({
	propertyId: z.string().min(1, "Choose a property"),
	unitId: z.string().min(1, "Choose a unit"),
	type: z.enum(manualBillTypes),
	billDate: z.iso.date("Enter a valid date"),
	amount: z
		.string()
		.trim()
		.regex(/^\d{1,8}(\.\d{1,2})?$/, "Enter an amount with up to 2 decimals")
		.refine((value) => Number(value) > 0, "Enter an amount above 0"),
});

export const updateBillSchema = billFormSchema.extend({
	id: z.string().min(1),
});

export type BillInput = z.infer<typeof billFormSchema>;
