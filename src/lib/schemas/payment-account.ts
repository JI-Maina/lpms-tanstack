import { z } from "zod";

export const paymentAccountTypes = [
	"paybill",
	"till",
	"bank",
	"phone",
] as const;

export type PaymentAccountType = (typeof paymentAccountTypes)[number];

export const paymentAccountTypeLabels: Record<PaymentAccountType, string> = {
	paybill: "Paybill",
	till: "Till",
	bank: "Bank account",
	phone: "Phone number",
};

const numberRules: Record<
	PaymentAccountType,
	{ pattern: RegExp; message: string }
> = {
	paybill: {
		pattern: /^\d{5,7}$/,
		message: "Enter a paybill of 5 to 7 digits",
	},
	till: { pattern: /^\d{5,8}$/, message: "Enter a till of 5 to 8 digits" },
	bank: {
		pattern: /^[A-Za-z0-9-]{5,30}$/,
		message: "Enter a bank account number",
	},
	phone: {
		pattern: /^(0|\+?254)[17]\d{8}$/,
		message: "Enter a phone number like 0712345678",
	},
};

const baseSchema = z.object({
	type: z.enum(paymentAccountTypes),
	// Numbers are often copied with spaces in them
	number: z.string().transform((value) => value.replace(/\s/g, "")),
	accountName: z.string().trim(),
	bankName: z.string().trim(),
	paybillAccount: z.string().trim(),
});

type PaymentAccountValues = z.infer<typeof baseSchema>;

// Checked together, because the type decides which fields are asked for. The
// form keeps what was typed in the hidden ones, so those are not checked
function checkValues(
	value: PaymentAccountValues,
	context: z.RefinementCtx<PaymentAccountValues>,
) {
	function addIssue(path: keyof PaymentAccountValues, message: string) {
		context.addIssue({ code: "custom", path: [path], message });
	}

	const { pattern, message } = numberRules[value.type];
	if (!pattern.test(value.number)) addIssue("number", message);

	if (!value.accountName) {
		addIssue("accountName", "Enter the name on the account");
	} else if (value.accountName.length > 120) {
		addIssue("accountName", "Name must be 120 characters or fewer");
	}

	if (value.type === "bank") {
		if (!value.bankName) {
			addIssue("bankName", "Enter the bank's name");
		} else if (value.bankName.length > 120) {
			addIssue("bankName", "Bank name must be 120 characters or fewer");
		}
	}

	if (value.type === "paybill" && value.paybillAccount.length > 30) {
		addIssue("paybillAccount", "Account must be 30 characters or fewer");
	}
}

export const paymentAccountFormSchema = baseSchema
	.extend({ addToAll: z.boolean() })
	.superRefine(checkValues);

export const createPaymentAccountSchema = baseSchema
	.extend({
		propertyId: z.string().min(1),
		// Saves a copy on each of the user's other properties too
		addToAll: z.boolean(),
	})
	.superRefine(checkValues);

export const updatePaymentAccountSchema = baseSchema
	.extend({ id: z.string().min(1) })
	.superRefine(checkValues);

export type PaymentAccountInput = PaymentAccountValues;
export type PaymentAccountFormInput = z.input<typeof paymentAccountFormSchema>;
