import { Link } from "@tanstack/react-router";
import BalanceText from "#/components/balances/balance-text";
import RecordPaymentDialog from "#/components/balances/record-payment";
import { getTenantKey, getUnitNames, type TenantBalance } from "#/lib/balances";
import { Button } from "../ui/button";
import DashboardCard, { EmptyText } from "./dashboard-card";

export default function TopDebts({ debts }: { debts: TenantBalance[] }) {
	return (
		<DashboardCard
			title="Who owes the most"
			action={
				debts.length > 0 && (
					<Button asChild variant="ghost" size="sm">
						<Link
							to="/dashboard/$propertyId/balances"
							params={{ propertyId: debts[0].property.id }}
							search={{ all: true }}
						>
							All balances
						</Link>
					</Button>
				)
			}
		>
			{debts.length <= 0 ? (
				<EmptyText>Nobody owes anything</EmptyText>
			) : (
				<ul className="divide-y">
					{debts.map((tenant) => (
						<li
							key={getTenantKey(tenant.property.id, tenant.tenantId)}
							className="flex items-center gap-3 py-2 first:pt-0 last:pb-0"
						>
							<div className="min-w-0 flex-1">
								<p className="truncate font-medium">{tenant.tenantName}</p>
								<p className="truncate text-xs text-muted-foreground">
									{getUnitNames(tenant)} · {tenant.property.name}
									{tenant.hasMovedOut && " · Moved out"}
								</p>
							</div>
							<BalanceText balance={tenant.balance} />
							<RecordPaymentDialog tenant={tenant} />
						</li>
					))}
				</ul>
			)}
		</DashboardCard>
	);
}
