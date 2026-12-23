import * as t from "drizzle-orm/pg-core";
import { pgTable } from "drizzle-orm/pg-core";

import { user } from "./accounts";

export const property = pgTable("property", {
	id: t.text("id").primaryKey(),
	name: t.text("name").notNull(),
	ownerId: t
		.text("owner_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
});
