import { formatMoney } from "#/lib/format";

// Above 0 is money owed, below 0 is credit
export default function BalanceText({
	balance,
	isOwn = false,
}: {
	balance: string;
	// The tenant is looking at their own
	isOwn?: boolean;
}) {
	const amount = Number(balance);

	if (amount > 0) {
		return (
			<span className="font-medium whitespace-nowrap text-destructive">
				{isOwn ? "You owe" : "Owes"} {formatMoney(amount)}
			</span>
		);
	}

	if (amount < 0) {
		return (
			<span className="font-medium whitespace-nowrap text-green-600 dark:text-green-400">
				{formatMoney(-amount)} in credit
			</span>
		);
	}

	return (
		<span className="whitespace-nowrap text-muted-foreground">
			Nothing owed
		</span>
	);
}
