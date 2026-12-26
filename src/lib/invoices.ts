import type { BillType } from "./schemas/bill";

// A tenant, and the unit they live in or were charged for
export type TenantUnit = {
	tenantId: string;
	tenantName: string;
	property: { id: string; name: string };
	unit: { id: string; name: string };
};

export type InvoiceLine = {
	id: string;
	type: BillType;
	billDate: string;
	amount: string;
};

// A bill on a saved invoice. Water bills have the readings behind them
export type InvoicedBill = InvoiceLine & {
	reading: string | null;
	previousReading: string | null;
	waterRate: string | null;
};

// An invoice that can be created, but hasn't been saved
export type InvoiceDraft = TenantUnit & {
	// The tenant has left the unit, so only their bills are charged
	hasMovedOut: boolean;
	rentAmount: string;
	bills: InvoiceLine[];
	totalAmount: string;
};

// A unit can have one invoice for each tenant in a month
export function getInvoiceKey(unitId: string, tenantId: string) {
	return `${unitId}:${tenantId}`;
}

// Puts each bill with the invoice it was charged on
export function addInvoicedBills<Invoice extends { id: string }>(
	invoices: Invoice[],
	lines: { invoiceId: string; bill: InvoicedBill }[],
) {
	const billsByInvoice = new Map<string, InvoicedBill[]>();

	for (const { invoiceId, bill } of lines) {
		const bills = billsByInvoice.get(invoiceId) ?? [];
		bills.push(bill);
		billsByInvoice.set(invoiceId, bills);
	}

	return invoices.map((invoice) => ({
		...invoice,
		bills: billsByInvoice.get(invoice.id) ?? [],
	}));
}

// Adds in cents, to avoid results like 0.30000000000000004
export function sumAmounts(amounts: string[]) {
	const cents = amounts.reduce(
		(sum, amount) => sum + Math.round(Number(amount) * 100),
		0,
	);

	return (cents / 100).toFixed(2);
}

// Takes and returns YYYY-MM
export function shiftMonth(month: string, months: number) {
	const [year, monthNumber] = month.split("-").map(Number);

	return new Date(Date.UTC(year, monthNumber - 1 + months, 1))
		.toISOString()
		.slice(0, 7);
}

// The first day of the month after a YYYY-MM month
export function getNextMonthStart(month: string) {
	return `${shiftMonth(month, 1)}-01`;
}

// Months to choose from: next month, this month and the 11 before it
export function getBillingMonths(today: string) {
	return Array.from({ length: 13 }, (_, index) =>
		shiftMonth(today.slice(0, 7), 1 - index),
	);
}

// One draft for each tenant with rent or uncharged bills, except where the unit
// already has an invoice for them this month
export function buildInvoiceDrafts(
	occupiedUnits: (TenantUnit & { rent: string })[],
	unchargedBills: (TenantUnit & { bill: InvoiceLine })[],
	invoiced: { unitId: string; tenantId: string }[],
): InvoiceDraft[] {
	const drafts = new Map<string, Omit<InvoiceDraft, "totalAmount">>();

	for (const { rent, ...party } of occupiedUnits) {
		drafts.set(getInvoiceKey(party.unit.id, party.tenantId), {
			...party,
			hasMovedOut: false,
			rentAmount: rent,
			bills: [],
		});
	}

	for (const { bill, ...party } of unchargedBills) {
		const key = getInvoiceKey(party.unit.id, party.tenantId);
		const draft = drafts.get(key) ?? {
			...party,
			hasMovedOut: true,
			rentAmount: "0.00",
			bills: [],
		};
		draft.bills.push(bill);
		drafts.set(key, draft);
	}

	for (const { unitId, tenantId } of invoiced) {
		drafts.delete(getInvoiceKey(unitId, tenantId));
	}

	return [...drafts.values()]
		.map((draft) => ({
			...draft,
			totalAmount: sumAmounts([
				draft.rentAmount,
				...draft.bills.map((bill) => bill.amount),
			]),
		}))
		.filter((draft) => Number(draft.totalAmount) > 0)
		.sort(
			(a, b) =>
				a.property.name.localeCompare(b.property.name) ||
				a.unit.name.localeCompare(b.unit.name, undefined, { numeric: true }) ||
				a.tenantName.localeCompare(b.tenantName),
		);
}
