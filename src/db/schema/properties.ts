import * as t from "drizzle-orm/pg-core";
import { pgTable } from "drizzle-orm/pg-core";

import { user } from "./accounts";
import { tenant } from "./users";

export const propertyType = t.pgEnum("property_type", [
  "apartment",
  "house",
  "commercial",
  "mixed",
]);

export const property = pgTable("property", {
  id: t.text("id").primaryKey(),
  name: t.text("name").notNull(),
  lrl: t.varchar("lrl", { length: 250 }).notNull().default(""),
  type: propertyType("type").notNull().default("apartment"),
  floors: t.integer("floors"),
  ownerId: t
    .text("owner_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  caretakerId: t
    .text("caretaker_id")
    .references(() => user.id, { onDelete: "set null" }),
  imageUrl: t.text("image_url"),
  waterRatePerUnit: t.numeric("water_rate_per_unit", {
    precision: 10,
    scale: 2,
  }),
});

export type Property = typeof property.$inferSelect;

export const unitType = t.pgEnum("unit_type", [
  "bedsitter",
  "one_bedroom",
  "two_bedroom",
  "three_bedroom",
  "four_bedroom",
  "five_bedroom",
  "six_bedroom",
  "shop",
  "office",
]);

export const unit = pgTable(
  "unit",
  {
    id: t.text("id").primaryKey(),
    name: t.varchar("name", { length: 120 }).notNull(),
    deposit: t.numeric("deposit", { precision: 10, scale: 2 }).notNull(),
    type: unitType("type").notNull(),
    rent: t.numeric("rent", { precision: 10, scale: 2 }).notNull(),
    size: t.numeric("size", { precision: 10, scale: 0 }).notNull(),
    imageUrl: t.text("image_url"),
    propertyId: t
      .text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    tenantId: t
      .text("tenant_id")
      .references(() => tenant.id, { onDelete: "set null" }),
  },
  (table) => [
    t.index("unit_propertyId_idx").on(table.propertyId),
    t.index("unit_tenantId_idx").on(table.tenantId),
  ],
);

export const meterReading = pgTable(
  "meter_reading",
  {
    id: t.text("id").primaryKey(),
    readingDate: t.date("reading_date").notNull(),
    reading: t.numeric("reading", { precision: 10, scale: 3 }).notNull(),
    // Only when the meter was replaced that day: "reading" is the old meter's
    // last number, and this is the number the new one starts from
    newMeterStart: t.numeric("new_meter_start", { precision: 10, scale: 3 }),
    // Who lived there and the rate on that day, so correcting a reading later
    // still bills the right tenant at the right price. No tenant means vacant
    tenantId: t
      .text("tenant_id")
      .references(() => tenant.id, { onDelete: "set null" }),
    waterRate: t.numeric("water_rate", { precision: 10, scale: 2 }),
    unitId: t
      .text("unit_id")
      .notNull()
      .references(() => unit.id, { onDelete: "cascade" }),
  },
  (table) => [
    t.index("meter_reading_unitId_idx").on(table.unitId),
    t
      .unique("meter_reading_unit_date_unique")
      .on(table.unitId, table.readingDate),
  ],
);

export const maintenanceType = t.pgEnum("maintenance_type", [
  "plumbing",
  "electrical",
  "painting",
  "carpentry",
  "cleaning",
  "pest_control",
  "appliance",
  "other",
]);

export const maintenanceStatus = t.pgEnum("maintenance_status", [
  "pending",
  "in_progress",
  "done",
]);

export const maintenance = pgTable(
  "maintenance",
  {
    id: t.text("id").primaryKey(),
    type: maintenanceType("type").notNull(),
    // Often unknown until the job is done
    fee: t.numeric("fee", { precision: 10, scale: 2 }),
    date: t.date("date").notNull(),
    status: maintenanceStatus("status").notNull().default("pending"),
    description: t.text("description").notNull(),
    propertyId: t
      .text("property_id")
      .notNull()
      .references(() => property.id, { onDelete: "cascade" }),
    // Empty for work on the whole property, like a roof or a gate
    unitId: t
      .text("unit_id")
      .references(() => unit.id, { onDelete: "set null" }),
    // Filled in when the unit is deleted, so its jobs don't look property-wide
    deletedUnitName: t.varchar("deleted_unit_name", { length: 120 }),
  },
  (table) => [
    t.index("maintenance_propertyId_idx").on(table.propertyId),
    t.index("maintenance_unitId_idx").on(table.unitId),
  ],
);
