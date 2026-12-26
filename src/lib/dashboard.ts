import { countTenants, type TenantBalance } from "./balances";
import { getInvoiceKey, shiftMonth, sumAmounts } from "./invoices";

const CHART_MONTHS = 6;
const TOP_DEBTS = 5;

export type AttentionType =
	| "not_invoiced"
	| "no_reading"
	| "vacant"
	| "open_maintenance"
	| "no_payment_details";

export type AttentionItem = {
	type: AttentionType;
	count: number;
	// Where they are, to link to the right page
	propertyIds: string[];
};

type DashboardInput = {
	// YYYY-MM
	month: string;
	properties: {
		id: string;
		name: string;
		waterRate: string | null;
		ownerName: string;
	}[];
	units: {
		id: string;
		propertyId: string;
		tenantId: string | null;
		rent: string;
	}[];
	// This month's
	invoices: { unitId: string; tenantId: string; totalAmount: string }[];
	readUnitIds: string[];
	// For rent and bills, since the first month on the chart
	received: { propertyId: string; month: string; total: string }[];
	maintenanceCosts: { month: string; total: string }[];
	openJobs: { propertyId: string; count: number }[];
	payablePropertyIds: string[];
	balances: TenantBalance[];
};

// The months on the chart, oldest first
export function getChartMonths(month: string) {
	return Array.from({ length: CHART_MONTHS }, (_, index) =>
		shiftMonth(month, index - CHART_MONTHS + 1),
	);
}

function toAttention(
	type: AttentionType,
	items: { propertyId: string }[],
	count = items.length,
): AttentionItem {
	return {
		type,
		count,
		propertyIds: [...new Set(items.map(({ propertyId }) => propertyId))],
	};
}

export function buildDashboard({
	month,
	properties,
	units,
	invoices,
	readUnitIds,
	received,
	maintenanceCosts,
	openJobs,
	payablePropertyIds,
	balances,
}: DashboardInput) {
	const invoiced = new Set(
		invoices.map(({ unitId, tenantId }) => getInvoiceKey(unitId, tenantId)),
	);
	const read = new Set(readUnitIds);
	const payable = new Set(payablePropertyIds);
	const metered = new Set(
		properties.filter(({ waterRate }) => waterRate).map(({ id }) => id),
	);

	const occupied = units.filter(({ tenantId }) => tenantId);
	const vacant = units.filter(({ tenantId }) => !tenantId);
	// One tenant's credit doesn't pay another's debt
	const debts = balances.filter(({ balance }) => Number(balance) > 0);

	const attention = [
		toAttention(
			"not_invoiced",
			occupied.filter(
				({ id, tenantId, rent }) =>
					tenantId &&
					Number(rent) > 0 &&
					!invoiced.has(getInvoiceKey(id, tenantId)),
			),
		),
		// Only where tenants pay for the water they use
		toAttention(
			"no_reading",
			occupied.filter(
				({ id, propertyId }) => metered.has(propertyId) && !read.has(id),
			),
		),
		toAttention("vacant", vacant),
		toAttention(
			"open_maintenance",
			openJobs,
			openJobs.reduce((total, { count }) => total + count, 0),
		),
		toAttention(
			"no_payment_details",
			properties
				.filter(({ id }) => !payable.has(id))
				.map(({ id }) => ({ propertyId: id })),
		),
	].filter(({ count }) => count > 0);

	const receivedThisMonth = received.filter((item) => item.month === month);

	return {
		month,
		invoiced: sumAmounts(invoices.map(({ totalAmount }) => totalAmount)),
		invoiceCount: invoices.length,
		received: sumAmounts(receivedThisMonth.map(({ total }) => total)),
		owed: sumAmounts(debts.map(({ balance }) => balance)),
		debtCount: countTenants(debts),
		unitCount: units.length,
		occupiedCount: occupied.length,
		vacantRent: sumAmounts(vacant.map(({ rent }) => rent)),
		attention,
		// The biggest are already first
		topDebts: debts.slice(0, TOP_DEBTS),
		properties: properties
			.map(({ id, name, ownerName }) => ({
				id,
				name,
				ownerName,
				unitCount: units.filter(({ propertyId }) => propertyId === id).length,
				occupiedCount: occupied.filter(({ propertyId }) => propertyId === id)
					.length,
				received: sumAmounts(
					receivedThisMonth
						.filter(({ propertyId }) => propertyId === id)
						.map(({ total }) => total),
				),
				owed: sumAmounts(
					debts
						.filter(({ property }) => property.id === id)
						.map(({ balance }) => balance),
				),
			}))
			.sort(
				(a, b) =>
					Number(b.owed) - Number(a.owed) || a.name.localeCompare(b.name),
			),
		months: getChartMonths(month).map((chartMonth) => ({
			month: chartMonth,
			received: sumAmounts(
				received
					.filter((item) => item.month === chartMonth)
					.map(({ total }) => total),
			),
			maintenance: sumAmounts(
				maintenanceCosts
					.filter((item) => item.month === chartMonth)
					.map(({ total }) => total),
			),
		})),
	};
}

export type DashboardSummary = ReturnType<typeof buildDashboard>;
