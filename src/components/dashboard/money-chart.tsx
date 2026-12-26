import type { DashboardSummary } from "#/lib/dashboard";
import { formatMoney, formatMonth } from "#/lib/format";
import { cn } from "#/lib/utils";
import DashboardCard, { EmptyText } from "./dashboard-card";

const colors = { received: "bg-chart-1", maintenance: "bg-chart-3" };

// Short, to fit above a bar: 45300 becomes 45.3K
const compactFormat = new Intl.NumberFormat("en-US", {
	notation: "compact",
	maximumFractionDigits: 1,
});

export default function MoneyChart({
	months,
}: {
	months: DashboardSummary["months"];
}) {
	const highest = Math.max(
		...months.flatMap(({ received, maintenance }) => [
			Number(received),
			Number(maintenance),
		]),
	);

	return (
		<DashboardCard title={`Last ${months.length} months`}>
			{highest <= 0 ? (
				<EmptyText>No payments or maintenance costs yet</EmptyText>
			) : (
				<>
					<div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
						<Legend color={colors.received} label="Received" />
						<Legend color={colors.maintenance} label="Maintenance costs" />
					</div>
					<ul className="flex min-h-48 flex-1 gap-2 sm:gap-4">
						{months.map(({ month, received, maintenance }) => {
							const name = formatMonth(month);

							return (
								<li key={month} className="flex min-w-0 flex-1 flex-col">
									<span className="sr-only">
										{name}: {formatMoney(Number(received))} received,{" "}
										{formatMoney(Number(maintenance))} spent on maintenance
									</span>
									<div
										aria-hidden="true"
										className="flex flex-1 justify-center gap-1 border-b"
									>
										<Bar
											amount={Number(received)}
											highest={highest}
											color={colors.received}
											title={`${name}: ${formatMoney(Number(received))} received`}
										/>
										<Bar
											amount={Number(maintenance)}
											highest={highest}
											color={colors.maintenance}
											title={`${name}: ${formatMoney(Number(maintenance))} spent on maintenance`}
										/>
									</div>
									<span
										aria-hidden="true"
										className="pt-1.5 text-center text-xs text-muted-foreground"
									>
										{name.slice(0, 3)}
									</span>
								</li>
							);
						})}
					</ul>
				</>
			)}
		</DashboardCard>
	);
}

function Bar({
	amount,
	highest,
	color,
	title,
}: {
	amount: number;
	highest: number;
	color: string;
	title: string;
}) {
	return (
		<div
			title={title}
			className="flex max-w-9 min-w-0 flex-1 flex-col items-center justify-end"
		>
			{amount > 0 && (
				<>
					<span className="text-[0.65rem] text-muted-foreground tabular-nums">
						{compactFormat.format(amount)}
					</span>
					{/* The rest of the height is for the amount above the bar */}
					<div
						className={cn("min-h-0.5 w-full rounded-t-sm", color)}
						style={{ height: `${(amount / highest) * 88}%` }}
					/>
				</>
			)}
		</div>
	);
}

function Legend({ color, label }: { color: string; label: string }) {
	return (
		<span className="inline-flex items-center gap-1.5">
			<span className={cn("size-2.5 rounded-sm", color)} />
			{label}
		</span>
	);
}
