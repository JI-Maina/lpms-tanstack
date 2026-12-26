// Dates are stored as YYYY-MM-DD

export function getToday() {
	// en-CA formats dates as YYYY-MM-DD, which date inputs need
	return new Date().toLocaleDateString("en-CA");
}

export function formatDate(date: string) {
	// UTC, so the day doesn't shift with the time zone
	return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	});
}

// Takes YYYY-MM and returns e.g. "December 2026"
export function formatMonth(month: string) {
	return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", {
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	});
}

export function formatMoney(amount: number) {
	const sign = amount < 0 ? "-" : "";

	return `${sign}KSh ${Math.abs(amount).toLocaleString("en-US", {
		minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
		maximumFractionDigits: 2,
	})}`;
}
