import * as t from "drizzle-orm/pg-core";
import { pgTable } from "drizzle-orm/pg-core";

import { user } from "./accounts";

const timestamps = {
	createdAt: t
		.timestamp("created_at", { precision: 6, withTimezone: true })
		.notNull()
		.defaultNow(),
	updatedAt: t
		.timestamp("updated_at", { precision: 6, withTimezone: true })
		.notNull()
		.defaultNow(),
};

export const owner = pgTable("owner", {
	id: t.text("id").primaryKey(),
	userId: t
		.text("user_id")
		.notNull()
		.unique()
		.references(() => user.id, { onDelete: "cascade" }),
	...timestamps,
});

export const caretaker = pgTable("caretaker", {
	id: t.text("id").primaryKey(),
	userId: t
		.text("user_id")
		.notNull()
		.unique()
		.references(() => user.id, { onDelete: "cascade" }),
	creatorId: t
		.text("creator_id")
		.references(() => user.id, { onDelete: "set null" }),
	...timestamps,
});

export const tenant = pgTable("tenant", {
	id: t.text("id").primaryKey(),
	userId: t
		.text("user_id")
		.notNull()
		.unique()
		.references(() => user.id, { onDelete: "cascade" }),
	idNumber: t.varchar("id_number", { length: 20 }).unique(),
	nokFirstName: t.varchar("nok_first_name", { length: 120 }).notNull(),
	nokLastName: t.varchar("nok_last_name", { length: 120 }).notNull(),
	nokPhoneNo: t.varchar("nok_phone_no", { length: 20 }).notNull(),
	creatorId: t
		.text("creator_id")
		.references(() => user.id, { onDelete: "set null" }),
	...timestamps,
});
