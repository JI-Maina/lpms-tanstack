import { z } from "zod";

export const paymentTypes = ["rent_and_bills", "deposit"] as const;
export const paymentMethods = ["cash", "mpesa", "bank"] as const;

export type PaymentType = (typeof paymentTypes)[number];
export type PaymentMethod = (typeof paymentMethods)[number];

export const paymentTypeLabels: Record<PaymentType, string> = {
	rent_and_bills: "Rent and bills",
	deposit: "Deposit",
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
	cash: "Cash",
	mpesa: "M-Pesa",
	bank: "Bank",
};

export const paymentFormSchema = z.object({
	propertyId: z.string().min(1, "Choose a property"),
	unitId: z.string().min(1, "Choose a unit"),
	paymentFor: z.enum(paymentTypes),
	paymentDate: z.iso.date("Enter a valid date"),
	amount: z
		.string()
		.trim()
		.regex(/^\d{1,8}(\.\d{1,2})?$/, "Enter an amount with up to 2 decimals")
		.refine((value) => Number(value) > 0, "Enter an amount above 0"),
	method: z.enum(paymentMethods),
	receiptNo: z
		.string()
		.trim()
		.max(15, "Receipt number must be 15 characters or fewer"),
});

// Without a tenant, the payment is from whoever lives in the unit
export const createPaymentSchema = paymentFormSchema.extend({
	tenantId: z.string().min(1).optional(),
});

export const updatePaymentSchema = paymentFormSchema.extend({
	id: z.string().min(1),
});

export type PaymentInput = z.infer<typeof paymentFormSchema>;
