import { defineRelations } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Without this, a dropped idle connection would crash the server
pool.on("error", (error) => {
	console.error("Idle database connection error", error);
});

const relations = defineRelations(schema);
const db = drizzle({ client: pool, relations });

export default db;
