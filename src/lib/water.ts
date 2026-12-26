// Both work in whole numbers, to avoid results like 0.30000000000000004

// Units of water used between two readings
export function getWaterUsage(from: string | number, to: string | number) {
	const usage = Math.round(Number(to) * 1000) - Math.round(Number(from) * 1000);
	return usage / 1000;
}

export function getWaterAmount(usage: number, rate: string) {
	const cents =
		(Math.round(usage * 1000) * Math.round(Number(rate) * 100)) / 1000;
	return Math.round(cents) / 100;
}
