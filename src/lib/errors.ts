// Shows the reason a server function gave, but never a raw database error
export function getErrorMessage(error: unknown, fallback: string) {
	if (error instanceof Error && !error.message.startsWith("Failed query")) {
		return error.message;
	}

	return fallback;
}
