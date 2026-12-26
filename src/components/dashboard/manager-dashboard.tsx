import { Building2Icon } from "lucide-react";
import type { ComponentProps } from "react";
import AddPropertyDialog from "#/components/properties/add-property";
import { useCanManage } from "#/hooks/use-can-manage";
import type { DashboardSummary } from "#/lib/dashboard";
import { cn } from "#/lib/utils";
import MoneyChart from "./money-chart";
import NeedsAttention from "./needs-attention";
import PropertyList from "./property-list";
import RecentPayments from "./recent-payments";
import Stats from "./stats";
import TopDebts from "./top-debts";

// For owners, about their own properties, for caretakers, about the ones they
// look after, and for admins, about everyone's
export default function ManagerDashboard({
	summary,
}: {
	summary: DashboardSummary & {
		recentPayments: ComponentProps<typeof RecentPayments>["payments"];
	};
}) {
	const canManage = useCanManage();
	const { properties } = summary;
	// Caretakers don't get the income chart
	const hasChart = summary.months.length > 0;

	if (properties.length <= 0) {
		return (
			<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
				<Building2Icon className="mb-3 size-8 text-muted-foreground" />
				<p className="font-medium">No properties yet</p>
				<p className="mb-4 text-sm text-muted-foreground">
					{canManage
						? "Add your first property to get started."
						: "They appear here once an owner assigns you to one."}
				</p>
				<AddPropertyDialog />
			</div>
		);
	}

	return (
		<>
			<Stats summary={summary} />
			<div className="grid gap-6 lg:grid-cols-2">
				<NeedsAttention summary={summary} />
				<TopDebts debts={summary.topDebts} />
			</div>
			<PropertyList properties={properties} />
			<div className={cn("grid gap-6", hasChart && "lg:grid-cols-2")}>
				{hasChart && <MoneyChart months={summary.months} />}
				<RecentPayments
					payments={summary.recentPayments}
					propertyId={properties[0].id}
				/>
			</div>
		</>
	);
}
