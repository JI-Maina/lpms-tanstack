import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { pgTable } from "drizzle-orm/pg-core";

import { meterReading, property, unit } from "./properties";
import { tenant } from "./users";

export const billType = t.pgEnum("bill_type", ["water", "garbage", "parking"]);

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
			.references(() => unit.id, { onDelete: "cascade" }),
		meterReadingId: t
			.text("meter_reading_id")
			.references(() => meterReading.id, { onDelete: "set null" }),
	},
	(table) => [t.index("bill_unitId_idx").on(table.unitId)],
);

export const payment = pgTable(
	"payment",
	{
		id: t.text("id").primaryKey(),
		paymentFor: t.varchar("payment_for", { length: 50 }).notNull(),
		paymentDate: t.date("payment_date").notNull(),
		amount: t.numeric("amount", { precision: 10, scale: 2 }).notNull(),
		method: t.varchar("method", { length: 200 }).notNull(),
		receiptNo: t.varchar("receipt_no", { length: 15 }),
		unitId: t
			.text("unit_id")
			.notNull()
			.references(() => unit.id, { onDelete: "cascade" }),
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
		totalAmount: t
			.numeric("total_amount", { precision: 10, scale: 2 })
			.notNull(),
		rentAmount: t.numeric("rent_amount", { precision: 10, scale: 2 }).notNull(),
		unitId: t
			.text("unit_id")
			.notNull()
			.references(() => unit.id, { onDelete: "cascade" }),
		tenantId: t
			.text("tenant_id")
			.notNull()
			.references(() => tenant.id, { onDelete: "cascade" }),
	},
	(table) => [
		t.index("invoice_unitId_idx").on(table.unitId),
		t.index("invoice_tenantId_idx").on(table.tenantId),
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
			.references(() => bill.id, { onDelete: "cascade" }),
	},
	(table) => [
		t.primaryKey({ columns: [table.invoiceId, table.billId] }),
		t.index("invoice_bill_billId_idx").on(table.billId),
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
