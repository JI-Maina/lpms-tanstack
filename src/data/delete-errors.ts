import { DrizzleQueryError } from "drizzle-orm/errors";

// Postgres codes for "other records still point to this one"
const inUseCodes = ["23503", "23001"];

// Server only: call this from inside server function handlers.
// Only bills, payments and invoices stop a unit or property from being deleted
export function toDeleteError(error: unknown, type: "unit" | "property") {
	const cause = error instanceof DrizzleQueryError ? error.cause : null;

	if (cause && "code" in cause && inUseCodes.includes(String(cause.code))) {
		return new Error(
			`This ${type} has bills, payments or invoices, so it can't be deleted`,
		);
	}

	console.error(error);
	return new Error(`Could not delete the ${type}. Please try again.`);
}
