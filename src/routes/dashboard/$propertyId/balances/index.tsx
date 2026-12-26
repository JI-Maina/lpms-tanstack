import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ScaleIcon } from "lucide-react";
import { useState } from "react";
import BalanceText from "#/components/balances/balance-text";
import RecordPaymentDialog from "#/components/balances/record-payment";
import ViewHistoryDialog from "#/components/balances/view-history";
import AllPropertiesButton from "#/components/shared/all-properties-button";
import FilterSelect from "#/components/shared/filter-select";
import PageHeader from "#/components/shared/page-header";
import Search from "#/components/shared/search";
import { balancesQueryOptions } from "#/data/querries";
import { usePropertyScope } from "#/hooks/use-property-scope";
import { getDebtSummary, getTenantKey, getUnitNames } from "#/lib/balances";
import { formatMoney } from "#/lib/format";

export const Route = createFileRoute("/dashboard/$propertyId/balances/")({
	loaderDeps: ({ search }) => ({ all: search.all }),
	loader: async ({ context, params, deps }) => {
		await context.queryClient.query(
			balancesQueryOptions(deps.all ? undefined : params.propertyId),
		);
	},
	component: BalancesPage,
});

const statusOptions = [
	{ value: "owes", label: "Owes money" },
	{ value: "credit", label: "In credit" },
	{ value: "settled", label: "Nothing owed" },
];

function getStatus(balance: string) {
	const amount = Number(balance);

	if (amount > 0) return "owes";
	return amount < 0 ? "credit" : "settled";
}

function BalancesPage() {
	const { scopeId, scopeLabel } = usePropertyScope();
	const { data: balances } = useSuspenseQuery(balancesQueryOptions(scopeId));
	const [query, setQuery] = useState("");
	const [status, setStatus] = useState("");

	const normalizedQuery = query.trim().toLowerCase();
	const filteredBalances = balances.filter(
		(item) =>
			(!status || getStatus(item.balance) === status) &&
			[item.tenantName, getUnitNames(item), item.property.name]
				.join(" ")
				.toLowerCase()
				.includes(normalizedQuery),
	);

	return (
		<main className="flex flex-col gap-6 px-4 py-6 md:px-6">
			<PageHeader
				title="Balances"
				description={`${scopeLabel} · ${getDebtSummary(balances).text}`}
			>
				<AllPropertiesButton />
				<Search
					value={query}
					onChange={setQuery}
					placeholder="Search tenants or units"
				/>
			</PageHeader>

			{balances.length > 0 && (
				<div className="flex flex-col gap-3 sm:flex-row">
					<FilterSelect
						value={status}
						onChange={setStatus}
						label="Filter by balance"
						allLabel="All balances"
						options={statusOptions}
					/>
				</div>
			)}

			{balances.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<ScaleIcon className="mb-3 size-8 text-muted-foreground" />
					<p className="font-medium">No balances yet</p>
					<p className="text-sm text-muted-foreground">
						Tenants appear here once they are in a unit.
					</p>
				</div>
			) : filteredBalances.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<p className="font-medium">No matching balances</p>
					<p className="text-sm text-muted-foreground">
						Try a different search or balance.
					</p>
				</div>
			) : (
				<div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
					<table className="w-full min-w-[820px] text-sm">
						<thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
							<tr>
								<th className="px-3 py-2 font-medium">Tenant</th>
								<th className="px-3 py-2 font-medium">Units</th>
								<th className="px-3 py-2 font-medium">Invoiced</th>
								<th className="px-3 py-2 font-medium">Paid</th>
								<th className="px-3 py-2 font-medium">Balance</th>
								<th className="px-3 py-2 text-right font-medium">Actions</th>
							</tr>
						</thead>
						<tbody>
							{filteredBalances.map((item) => (
								<tr
									key={getTenantKey(item.property.id, item.tenantId)}
									className="border-b last:border-0"
								>
									<td className="px-3 py-2">
										<p className="font-medium">{item.tenantName}</p>
										{item.hasMovedOut && (
											<p className="text-xs text-muted-foreground">Moved out</p>
										)}
									</td>
									<td className="px-3 py-2">
										<p>{getUnitNames(item)}</p>
										<Link
											to="/dashboard/$propertyId"
											params={{ propertyId: item.property.id }}
											className="text-xs text-muted-foreground underline-offset-4 hover:underline"
										>
											{item.property.name}
										</Link>
									</td>
									<td className="px-3 py-2 whitespace-nowrap">
										{formatMoney(Number(item.invoiced))}
									</td>
									<td className="px-3 py-2 whitespace-nowrap">
										{formatMoney(Number(item.paid))}
									</td>
									<td className="px-3 py-2">
										<BalanceText balance={item.balance} />
									</td>
									<td className="px-3 py-2">
										<div className="flex items-center justify-end gap-1">
											<ViewHistoryDialog tenant={item} />
											<RecordPaymentDialog tenant={item} />
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</main>
	);
}
