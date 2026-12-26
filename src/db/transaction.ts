import type db from "#/db";

// Type only, so importing it never pulls the database into the browser bundle
export type Transaction = Parameters<
	Parameters<(typeof db)["transaction"]>[0]
>[0];
