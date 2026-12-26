import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { pgTable } from "drizzle-orm/pg-core";
import { user } from "./accounts";
import { meterReading, property, unit } from "./properties";
import { tenant } from "./users";

// The owner or caretaker who added it. Empty for records from before this was
// kept, or when that person's account is deleted
const recordedById = () =>
	t.text("recorded_by_id").references(() => user.id, { onDelete: "set null" });

export const billType = t.pgEnum("bill_type", ["water", "garbage", "parking"]);

// Tenants often pay rent and bills in one amount, so they share a type
export const paymentType = t.pgEnum("payment_type", [
	"rent_and_bills",
	"deposit",
]);

export const paymentMethod = t.pgEnum("payment_method", [
	"cash",
	"mpesa",
	"bank",
]);

export const paymentAccountType = t.pgEnum("payment_account_type", [
	"paybill",
	"till",
	"bank",
	"phone",
]);

// Where a property's tenants should send their money. Only shown to people:
// payments are still recorded by hand
export const paymentAccount = pgTable(
	"payment_account",
	{
		id: t.text("id").primaryKey(),
		type: paymentAccountType("type").notNull(),
		// Text, so a leading 0 is kept
		number: t.varchar("number", { length: 30 }).notNull(),
		// The name tenants should see before they confirm
		accountName: t.varchar("account_name", { length: 120 }).notNull(),
		bankName: t.varchar("bank_name", { length: 120 }),
		// Only for a paybill. Empty means tenants use their unit's name
		paybillAccount: t.varchar("paybill_account", { length: 30 }),
		propertyId: t
			.text("property_id")
			.notNull()
			.references(() => property.id, { onDelete: "cascade" }),
		createdAt: t
			.timestamp("created_at", { precision: 6, withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [
		// Also covers finding a property's accounts, so they need no other index
		t
			.unique("payment_account_details_unique")
			.on(
				table.propertyId,
				table.type,
				table.number,
				table.bankName,
				table.paybillAccount,
			)
			.nullsNotDistinct(),
		t.check(
			"payment_account_bank_name_check",
			sql`(${table.type} = 'bank') = (${table.bankName} is not null)`,
		),
		t.check(
			"payment_account_paybill_account_check",
			sql`${table.type} = 'paybill' or ${table.paybillAccount} is null`,
		),
	],
);

// Bills, payments and invoices use "restrict" on their unit, so a unit (or its
// property) can't be deleted once it has financial history

export const bill = pgTable(
	"bill",
	{
		id: t.text("id").primaryKey(),
		billDate: t.date("bill_date").notNull(),
		type: billType("type").notNull(),
		amount: t.numeric("amount", { precision: 10, scale: 2 }).notNull(),
		unitId: t
			.text("unit_id")
			.notNull()
			.references(() => unit.id, { onDelete: "restrict" }),
		// Who the bill is for, even after they move out
		tenantId: t
			.text("tenant_id")
			.notNull()
			.references(() => tenant.id, { onDelete: "cascade" }),
		// Only for metered water. A reading has one bill, deleted along with it
		meterReadingId: t
			.text("meter_reading_id")
			.unique("bill_meterReadingId_unique")
			.references(() => meterReading.id, { onDelete: "cascade" }),
		recordedById: recordedById(),
	},
	(table) => [
		t.index("bill_unitId_idx").on(table.unitId),
		t.index("bill_tenantId_idx").on(table.tenantId),
	],
);

export const payment = pgTable(
	"payment",
	{
		id: t.text("id").primaryKey(),
		paymentFor: paymentType("payment_for").notNull(),
		paymentDate: t.date("payment_date").notNull(),
		amount: t.numeric("amount", { precision: 10, scale: 2 }).notNull(),
		method: paymentMethod("method").notNull(),
		receiptNo: t.varchar("receipt_no", { length: 15 }),
		recordedById: recordedById(),
		unitId: t
			.text("unit_id")
			.notNull()
			.references(() => unit.id, { onDelete: "restrict" }),
		tenantId: t
			.text("tenant_id")
			.references(() => tenant.id, { onDelete: "cascade" }),
	},
	(table) => [
		t.index("payment_unitId_idx").on(table.unitId),
		t.index("payment_tenantId_idx").on(table.tenantId),
	],
);

export const invoice = pgTable(
	"invoice",
	{
		id: t.text("id").primaryKey(),
		invoiceDate: t.date("invoice_date").notNull(),
		// The month being charged for, stored as its first day
		billingMonth: t.date("billing_month").notNull(),
		totalAmount: t
			.numeric("total_amount", { precision: 10, scale: 2 })
			.notNull(),
		rentAmount: t.numeric("rent_amount", { precision: 10, scale: 2 }).notNull(),
		recordedById: recordedById(),
		unitId: t
			.text("unit_id")
			.notNull()
			.references(() => unit.id, { onDelete: "restrict" }),
		tenantId: t
			.text("tenant_id")
			.notNull()
			.references(() => tenant.id, { onDelete: "cascade" }),
	},
	(table) => [
		t.index("invoice_tenantId_idx").on(table.tenantId),
		t
			.unique("invoice_unit_tenant_month_unique")
			.on(table.unitId, table.tenantId, table.billingMonth),
		t.check(
			"invoice_billing_month_check",
			sql`extract(day from ${table.billingMonth}) = 1`,
		),
	],
);

export const invoiceBill = pgTable(
	"invoice_bill",
	{
		invoiceId: t
			.text("invoice_id")
			.notNull()
			.references(() => invoice.id, { onDelete: "cascade" }),
		billId: t
			.text("bill_id")
			.notNull()
			// A bill can't be deleted while it's on an invoice
			.references(() => bill.id, { onDelete: "no action" }),
	},
	(table) => [
		t.primaryKey({ columns: [table.invoiceId, table.billId] }),
		// A bill can only be charged once
		t.unique("invoice_bill_billId_unique").on(table.billId),
	],
);

export const incomeStatement = pgTable(
	"income_statement",
	{
		id: t.text("id").primaryKey(),
		propertyId: t
			.text("property_id")
			.notNull()
			.references(() => property.id, { onDelete: "cascade" }),
		statementMonth: t.integer("statement_month").notNull(),
		statementYear: t.integer("statement_year").notNull(),
		totalIncome: t
			.numeric("total_income", { precision: 10, scale: 2 })
			.notNull(),
		totalExpenses: t
			.numeric("total_expenses", { precision: 10, scale: 2 })
			.notNull(),
		netIncome: t.numeric("net_income", { precision: 10, scale: 2 }).notNull(),
		period: t.varchar("period", { length: 7 }).notNull().default("monthly"),
	},
	(table) => [
		t
			.unique("income_statement_property_period_unique")
			.on(table.propertyId, table.statementYear, table.statementMonth),
		t.check(
			"income_statement_month_check",
			sql`${table.statementMonth} between 1 and 12`,
		),
	],
);
