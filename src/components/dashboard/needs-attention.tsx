import { Link, linkOptions } from "@tanstack/react-router";
import {
	ChevronRightIcon,
	CircleCheckIcon,
	DoorOpenIcon,
	DropletsIcon,
	type LucideIcon,
	ScrollTextIcon,
	WalletIcon,
	WrenchIcon,
} from "lucide-react";
import type {
	AttentionItem,
	AttentionType,
	DashboardSummary,
} from "#/lib/dashboard";
import { formatMoney, formatMonth } from "#/lib/format";
import DashboardCard from "./dashboard-card";

const icons: Record<AttentionType, LucideIcon> = {
	not_invoiced: ScrollTextIcon,
	no_reading: DropletsIcon,
	vacant: DoorOpenIcon,
	open_maintenance: WrenchIcon,
	no_payment_details: WalletIcon,
};

function getText({ type, count }: AttentionItem, summary: DashboardSummary) {
	const units = count === 1 ? "1 unit" : `${count} units`;

	switch (type) {
		case "not_invoiced":
			return `${units} not invoiced for ${formatMonth(summary.month)}`;
		case "no_reading":
			return `${units} without a meter reading this month`;
		case "vacant":
			return `${count === 1 ? "1 vacant unit" : `${count} vacant units`}, ${formatMoney(Number(summary.vacantRent))} of rent a month`;
		case "open_maintenance":
			return `${count === 1 ? "1 maintenance job" : `${count} maintenance jobs`} still open`;
		case "no_payment_details":
			return `${count === 1 ? "1 property" : `${count} properties`} without payment details`;
	}
}

// One property's page, or the same page for all of them when it's about several
function getLink({ type, propertyIds }: AttentionItem) {
	const [propertyId] = propertyIds;
	const hasSeveral = propertyIds.length > 1;
	const target = {
		params: { propertyId },
		search: { all: hasSeveral || undefined },
	};

	switch (type) {
		case "not_invoiced":
			return linkOptions({ to: "/dashboard/$propertyId/invoices", ...target });
		case "no_reading":
			return linkOptions({ to: "/dashboard/$propertyId/bills", ...target });
		case "open_maintenance":
			return linkOptions({
				to: "/dashboard/$propertyId/maintenance",
				...target,
			});
		// Units and payment details are only listed on their own property's page
		case "vacant":
		case "no_payment_details":
			return hasSeveral
				? linkOptions({ to: "/dashboard/properties" })
				: linkOptions({ to: "/dashboard/$propertyId", params: { propertyId } });
	}
}

export default function NeedsAttention({
	summary,
}: {
	summary: DashboardSummary;
}) {
	return (
		<DashboardCard title="Needs attention">
			{summary.attention.length <= 0 ? (
				<p className="flex items-center justify-center gap-2 py-6 text-muted-foreground">
					<CircleCheckIcon className="size-4 text-primary" />
					Nothing needs your attention
				</p>
			) : (
				<ul className="-mx-2">
					{summary.attention.map((item) => {
						const Icon = icons[item.type];

						return (
							<li key={item.type}>
								<Link
									{...getLink(item)}
									className="flex items-center gap-3 rounded-lg px-2 py-2.5 outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
								>
									<Icon className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
									<span className="min-w-0 flex-1">
										{getText(item, summary)}
									</span>
									<ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
								</Link>
							</li>
						);
					})}
				</ul>
			)}
		</DashboardCard>
	);
}
