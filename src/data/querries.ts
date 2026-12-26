import { queryOptions } from "@tanstack/react-query";
import type { InvoiceDraftsInput } from "#/lib/schemas/invoice";
import { getTenantBalances } from "./balances";
import { getBills } from "./bills";
import { getCaretakers } from "./caretakers";
import { getDashboard } from "./dashboard";
import { getInvoiceDrafts, getInvoices } from "./invoices";
import { getMaintenance } from "./maintenance";
import { getMeterReadings } from "./meter-readings";
import { getPaymentAccounts } from "./payment-accounts";
import { getPayments } from "./payments";
import { getProperties, getProperty } from "./properties";
import { getAvailableTenants, getTenants } from "./tenants";

// Its page always refetches it, because nearly every change affects it
export const dashboardQueryOptions = queryOptions({
	queryKey: ["dashboard"],
	queryFn: () => getDashboard(),
});

export const propertiesQueryOptions = queryOptions({
	queryKey: ["properties"],
	queryFn: () => getProperties(),
});

export const propertyQueryOptions = (propertyId: string) =>
	queryOptions({
		queryKey: ["properties", propertyId],
		queryFn: () => getProperty({ data: { id: propertyId } }),
	});

// The lists below cover one property, or all of them without a propertyId
export const balancesQueryOptions = (propertyId?: string) =>
	queryOptions({
		queryKey: ["balances", { propertyId }],
		queryFn: () => getTenantBalances({ data: { propertyId } }),
	});

export const billsQueryOptions = (propertyId?: string) =>
	queryOptions({
		queryKey: ["bills", { propertyId }],
		queryFn: () => getBills({ data: { propertyId } }),
	});

// Under "bills", because each reading decides a water bill: refreshing one
// refreshes the other
export const meterReadingsQueryOptions = (propertyId?: string) =>
	queryOptions({
		queryKey: ["bills", "meter-readings", { propertyId }],
		queryFn: () => getMeterReadings({ data: { propertyId } }),
	});

export const caretakersQueryOptions = (propertyId?: string) =>
	queryOptions({
		queryKey: ["caretakers", { propertyId }],
		queryFn: () => getCaretakers({ data: { propertyId } }),
	});

export const invoicesQueryOptions = (propertyId?: string) =>
	queryOptions({
		queryKey: ["invoices", { propertyId }],
		queryFn: () => getInvoices({ data: { propertyId } }),
	});

export const maintenanceQueryOptions = (propertyId?: string) =>
	queryOptions({
		queryKey: ["maintenance", { propertyId }],
		queryFn: () => getMaintenance({ data: { propertyId } }),
	});

export const paymentAccountsQueryOptions = (propertyId?: string) =>
	queryOptions({
		queryKey: ["payment-accounts", { propertyId }],
		queryFn: () => getPaymentAccounts({ data: { propertyId } }),
	});

export const paymentsQueryOptions = (propertyId?: string) =>
	queryOptions({
		queryKey: ["payments", { propertyId }],
		queryFn: () => getPayments({ data: { propertyId } }),
	});

export const tenantsQueryOptions = (propertyId?: string) =>
	queryOptions({
		queryKey: ["tenants", { propertyId }],
		queryFn: () => getTenants({ data: { propertyId } }),
	});

// Always refetched on open: assigning tenants or deleting units changes who is available
export const availableTenantsQueryOptions = queryOptions({
	queryKey: ["tenants", "available"],
	queryFn: () => getAvailableTenants(),
	staleTime: 0,
});

// Always refetched on open: rent, bills and tenants all change what is left to invoice
export const invoiceDraftsQueryOptions = (input: InvoiceDraftsInput) =>
	queryOptions({
		queryKey: ["invoices", "drafts", input],
		queryFn: () => getInvoiceDrafts({ data: input }),
		staleTime: 0,
	});
