import { Link } from "@tanstack/react-router";
import { useUserRole } from "#/hooks/use-can-manage";
import type { DashboardSummary } from "#/lib/dashboard";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";
import { Button } from "../ui/button";
import DashboardCard from "./dashboard-card";

export default function PropertyList({
	properties,
}: {
	properties: DashboardSummary["properties"];
}) {
	const isAdmin = useUserRole() === "admin";

	return (
		<DashboardCard
			title="Properties"
			action={
				<Button asChild variant="ghost" size="sm">
					<Link to="/dashboard/properties">All properties</Link>
				</Button>
			}
		>
			<div className="overflow-x-auto">
				<table className="w-full min-w-[480px]">
					<thead className="border-b text-left text-xs text-muted-foreground">
						<tr>
							<th className="py-2 pr-3 font-medium">Property</th>
							<th className="px-3 py-2 font-medium">Occupied</th>
							<th className="px-3 py-2 text-right font-medium">
								Received this month
							</th>
							<th className="py-2 pl-3 text-right font-medium">Owed</th>
						</tr>
					</thead>
					<tbody>
						{properties.map((property) => (
							<tr key={property.id} className="border-b last:border-0">
								<td className="py-2 pr-3">
									<Link
										to="/dashboard/$propertyId"
										params={{ propertyId: property.id }}
										className="font-medium underline-offset-4 hover:underline"
									>
										{property.name}
									</Link>
									{isAdmin && (
										<p className="text-xs text-muted-foreground">
											Owned by {property.ownerName}
										</p>
									)}
								</td>
								<td className="px-3 py-2 whitespace-nowrap">
									{property.unitCount > 0
										? `${property.occupiedCount} of ${property.unitCount}`
										: "No units"}
								</td>
								<td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
									{formatMoney(Number(property.received))}
								</td>
								<td
									className={cn(
										"py-2 pl-3 text-right whitespace-nowrap tabular-nums",
										Number(property.owed) > 0
											? "font-medium text-destructive"
											: "text-muted-foreground",
									)}
								>
									{formatMoney(Number(property.owed))}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</DashboardCard>
	);
}
