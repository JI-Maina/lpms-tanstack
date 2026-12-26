import { formatMoney, formatMonth } from "./format";
import {
	type PaymentAccountType,
	paymentAccountTypeLabels,
} from "./schemas/payment-account";

export type PaymentAccount = {
	id: string;
	propertyId: string;
	type: PaymentAccountType;
	number: string;
	accountName: string;
	bankName: string | null;
	// Empty means tenants use their unit's name
	paybillAccount: string | null;
};

// One line, for where there is little space
export function getAccountSummary(account: PaymentAccount) {
	switch (account.type) {
		case "paybill":
			return `Paybill ${account.number} · Account: ${account.paybillAccount ?? "unit name"}`;
		case "till":
			return `Till ${account.number}`;
		case "bank":
			return `${account.bankName} ${account.number}`;
		case "phone":
			return `Phone ${account.number}`;
	}
}

// Without a unit, it says what to use instead of a unit's name
export function getAccountLines(account: PaymentAccount, unitName?: string) {
	const lines = [
		{ label: paymentAccountTypeLabels[account.type], value: account.number },
	];

	if (account.type === "bank" && account.bankName) {
		lines.unshift({ label: "Bank", value: account.bankName });
	}

	if (account.type === "paybill") {
		lines.push({
			label: "Account number",
			value: account.paybillAccount ?? unitName ?? "Your unit name",
		});
	}

	lines.push({ label: "Name", value: account.accountName });

	return lines;
}

export function getAccountText(account: PaymentAccount, unitName?: string) {
	return getAccountLines(account, unitName)
		.map(({ label, value }) => `${label}: ${value}`)
		.join("\n");
}

// A message to send to the tenant
export function buildPaymentMessage(
	invoice: {
		billingMonth: string;
		totalAmount: string;
		unit: { name: string };
		property: { name: string };
	},
	accounts: PaymentAccount[],
) {
	const month = formatMonth(invoice.billingMonth.slice(0, 7));

	return [
		`Invoice for ${month}\n${invoice.unit.name}, ${invoice.property.name}\nTotal: ${formatMoney(Number(invoice.totalAmount))}`,
		accounts.length > 1 ? "Pay using any one of these:" : "Pay using:",
		...accounts.map((account) => getAccountText(account, invoice.unit.name)),
	].join("\n\n");
}
