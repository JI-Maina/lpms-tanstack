import { z } from "zod";

// YYYY-MM
const billingMonthSchema = z
	.string()
	.regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Choose a month");

// Without a property or unit, drafts cover all of the user's properties
export const invoiceDraftsSchema = z.object({
	billingMonth: billingMonthSchema,
	propertyId: z.string().min(1).optional(),
	unitId: z.string().min(1).optional(),
});

export const invoiceFormSchema = z.object({
	billingMonth: billingMonthSchema,
	invoiceDate: z.iso.date("Enter a valid date"),
});

export const createInvoicesSchema = invoiceFormSchema.extend({
	invoices: z
		.array(
			z.object({
				unitId: z.string().min(1),
				tenantId: z.string().min(1),
				// What the user saw, to notice if it has changed since
				totalAmount: z.string().min(1),
			}),
		)
		.min(1, "Choose at least one invoice"),
});

export type InvoiceDraftsInput = z.infer<typeof invoiceDraftsSchema>;
export type InvoiceFormInput = z.infer<typeof invoiceFormSchema>;
