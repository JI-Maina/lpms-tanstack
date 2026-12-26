import {
	Building2Icon,
	type LucideIcon,
	ScaleIcon,
	ScrollTextIcon,
	WalletIcon,
} from "lucide-react";
import type { DashboardSummary } from "#/lib/dashboard";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";
import { Card, CardContent } from "../ui/card";

export default function Stats({ summary }: { summary: DashboardSummary }) {
	const { invoiceCount, debtCount, unitCount, occupiedCount } = summary;
	const vacantCount = unitCount - occupiedCount;

	return (
		<section
			aria-label="Summary"
			className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
		>
			<Stat
				icon={ScrollTextIcon}
				label="Invoiced this month"
				value={formatMoney(Number(summary.invoiced))}
				details={invoiceCount === 1 ? "1 invoice" : `${invoiceCount} invoices`}
			/>
			<Stat
				icon={WalletIcon}
				label="Received this month"
				value={formatMoney(Number(summary.received))}
				details="Rent and bills, without deposits"
			/>
			<Stat
				icon={ScaleIcon}
				label="Total owed"
				value={formatMoney(Number(summary.owed))}
				details={
					debtCount <= 0
						? "Nobody owes anything"
						: `By ${debtCount === 1 ? "1 tenant" : `${debtCount} tenants`}`
				}
				isBad={debtCount > 0}
			/>
			<Stat
				icon={Building2Icon}
				label="Occupied units"
				value={`${occupiedCount} of ${unitCount}`}
				details={
					unitCount <= 0
						? "No units yet"
						: vacantCount <= 0
							? "Fully occupied"
							: `${vacantCount} vacant`
				}
			/>
		</section>
	);
}

function Stat({
	icon: Icon,
	label,
	value,
	details,
	isBad = false,
}: {
	icon: LucideIcon;
	label: string;
	value: string;
	details: string;
	isBad?: boolean;
}) {
	return (
		<Card>
			<CardContent className="space-y-1">
				<p className="flex items-center gap-1.5 text-muted-foreground">
					<Icon className="size-4 shrink-0" />
					{label}
				</p>
				<p
					className={cn(
						"font-heading text-2xl font-semibold tracking-tight",
						isBad && "text-destructive",
					)}
				>
					{value}
				</p>
				<p className="text-xs text-muted-foreground">{details}</p>
			</CardContent>
		</Card>
	);
}
