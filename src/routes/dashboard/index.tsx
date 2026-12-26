import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Building2Icon } from "lucide-react";
import MoneyChart from "#/components/dashboard/money-chart";
import NeedsAttention from "#/components/dashboard/needs-attention";
import PropertyList from "#/components/dashboard/property-list";
import RecentPayments from "#/components/dashboard/recent-payments";
import Stats from "#/components/dashboard/stats";
import TopDebts from "#/components/dashboard/top-debts";
import AddPropertyDialog from "#/components/properties/add-property";
import { dashboardQueryOptions } from "#/data/querries";

export const Route = createFileRoute("/dashboard/")({
	loader: async ({ context }) => {
		await context.queryClient.query({ ...dashboardQueryOptions, staleTime: 0 });
	},
	component: Dashboard,
});

function Dashboard() {
	const { data: summary } = useSuspenseQuery(dashboardQueryOptions);
	const { properties } = summary;

	return (
		<main className="flex flex-col gap-6 px-4 py-6 md:px-6">
			<h1 className="sr-only">Dashboard</h1>

			{properties.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<Building2Icon className="mb-3 size-8 text-muted-foreground" />
					<p className="font-medium">No properties yet</p>
					<p className="mb-4 text-sm text-muted-foreground">
						Add your first property to get started.
					</p>
					<AddPropertyDialog />
				</div>
			) : (
				<>
					<Stats summary={summary} />
					<div className="grid gap-6 lg:grid-cols-2">
						<NeedsAttention summary={summary} />
						<TopDebts debts={summary.topDebts} />
					</div>
					<PropertyList properties={properties} />
					<div className="grid gap-6 lg:grid-cols-2">
						<MoneyChart months={summary.months} />
						<RecentPayments
							payments={summary.recentPayments}
							propertyId={properties[0].id}
						/>
					</div>
				</>
			)}
		</main>
	);
}
