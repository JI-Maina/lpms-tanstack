import { formatMoney, formatMonth } from "./format";
import { sumAmounts, type TenantUnit } from "./invoices";
import { type PaymentMethod, paymentMethodLabels } from "./schemas/payment";

// What a tenant owes on one property: every invoice so far, minus everything
// they paid for rent and bills. Deposits don't count
export type TenantBalance = TenantUnit & {
	// The unit is then the last one they were invoiced for
	hasMovedOut: boolean;
	invoiced: string;
	paid: string;
	// Below 0 means they are in credit
	balance: string;
};

type UnitTotal = TenantUnit & { total: string };

export function getTenantKey(propertyId: string, tenantId: string) {
	return `${propertyId}:${tenantId}`;
}

// Totals are per unit, with the latest units first. The biggest debts come first
// in the result
export function buildBalances(
	residents: TenantUnit[],
	invoiced: UnitTotal[],
	paid: UnitTotal[],
): TenantBalance[] {
	const entries = new Map<
		string,
		TenantUnit & { hasMovedOut: boolean; invoiced: string[]; paid: string[] }
	>();

	function getEntry(
		{ tenantId, tenantName, property, unit }: TenantUnit,
		hasMovedOut: boolean,
	) {
		const key = getTenantKey(property.id, tenantId);
		const entry = entries.get(key) ?? {
			tenantId,
			tenantName,
			property,
			unit,
			hasMovedOut,
			invoiced: [],
			paid: [],
		};
		entries.set(key, entry);
		return entry;
	}

	// First, so that tenants are listed with the unit they live in now
	for (const resident of residents) getEntry(resident, false);
	for (const item of invoiced) getEntry(item, true).invoiced.push(item.total);
	for (const item of paid) getEntry(item, true).paid.push(item.total);

	return [...entries.values()]
		.map((entry) => {
			const invoicedTotal = sumAmounts(entry.invoiced);
			const paidTotal = sumAmounts(entry.paid);

			return {
				...entry,
				invoiced: invoicedTotal,
				paid: paidTotal,
				balance: sumAmounts([invoicedTotal, `-${paidTotal}`]),
			};
		})
		.sort(
			(a, b) =>
				Number(b.balance) - Number(a.balance) ||
				a.tenantName.localeCompare(b.tenantName),
		);
}

// Only counts what is owed: one tenant's credit doesn't pay another's debt
export function getDebtSummary(balances: TenantBalance[]) {
	const debts = balances.filter(({ balance }) => Number(balance) > 0);
	const total = Number(sumAmounts(debts.map(({ balance }) => balance)));

	return {
		hasDebt: debts.length > 0,
		text:
			debts.length > 0
				? `${formatMoney(total)} owed by ${debts.length === 1 ? "1 tenant" : `${debts.length} tenants`}`
				: "Nothing owed",
	};
}

export type HistoryEntry = {
	id: string;
	type: "invoice" | "payment";
	date: string;
	label: string;
	amount: string;
	// What the tenant owed after this
	balance: string;
};

// A tenant's invoices and payments, newest first
export function buildHistory(
	invoices: {
		id: string;
		invoiceDate: string;
		billingMonth: string;
		totalAmount: string;
	}[],
	payments: {
		id: string;
		paymentDate: string;
		amount: string;
		method: PaymentMethod;
		receiptNo: string | null;
	}[],
): HistoryEntry[] {
	const entries = [
		...invoices.map((invoice) => ({
			id: invoice.id,
			type: "invoice" as const,
			date: invoice.invoiceDate,
			label: `Invoice for ${formatMonth(invoice.billingMonth.slice(0, 7))}`,
			amount: invoice.totalAmount,
		})),
		...payments.map((payment) => ({
			id: payment.id,
			type: "payment" as const,
			date: payment.paymentDate,
			label: ["Payment", paymentMethodLabels[payment.method], payment.receiptNo]
				.filter(Boolean)
				.join(" · "),
			amount: payment.amount,
		})),
		// On the same day, the invoice counts as coming first
	].sort(
		(a, b) => a.date.localeCompare(b.date) || a.type.localeCompare(b.type),
	);

	let balance = "0.00";

	return entries
		.map((entry) => {
			const change =
				entry.type === "invoice" ? entry.amount : `-${entry.amount}`;
			balance = sumAmounts([balance, change]);

			return { ...entry, balance };
		})
		.reverse();
}
