import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import ManagerDashboard from "#/components/dashboard/manager-dashboard";
import TenantDashboard from "#/components/dashboard/tenant-dashboard";
import { dashboardQueryOptions } from "#/data/querries";

export const Route = createFileRoute("/dashboard/")({
	loader: async ({ context }) => {
		await context.queryClient.query({ ...dashboardQueryOptions, staleTime: 0 });
	},
	component: Dashboard,
});

function Dashboard() {
	// The server decides the view from the user's role
	const { data } = useSuspenseQuery(dashboardQueryOptions);

	return (
		<main className="flex flex-col gap-6 px-4 py-6 md:px-6">
			<h1 className="sr-only">Dashboard</h1>

			{data.view === "tenant" ? (
				<TenantDashboard data={data} />
			) : (
				<ManagerDashboard summary={data} />
			)}
		</main>
	);
}
