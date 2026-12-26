import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { FileTextIcon } from "lucide-react";
import { useState } from "react";
import AllPropertiesButton from "#/components/shared/all-properties-button";
import FilterSelect from "#/components/shared/filter-select";
import PageHeader from "#/components/shared/page-header";
import TenantStatement from "#/components/statements/tenant-statement";
import {
	invoicesQueryOptions,
	maintenanceQueryOptions,
	paymentsQueryOptions,
} from "#/data/querries";
import { useUserRole } from "#/hooks/use-can-manage";
import { usePropertyScope } from "#/hooks/use-property-scope";
import { formatMoney, formatMonth } from "#/lib/format";
import { getStatements, getStatementTotals } from "#/lib/statements";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/dashboard/$propertyId/statements/")({
	loaderDeps: ({ search }) => ({ all: search.all }),
	loader: async ({ context, params, deps }) => {
		const scopeId = deps.all ? undefined : params.propertyId;
		await Promise.all([
			context.queryClient.query(paymentsQueryOptions(scopeId)),
			context.user.role === "tenant"
				? context.queryClient.query(invoicesQueryOptions(scopeId))
				: context.queryClient.query(maintenanceQueryOptions(scopeId)),
		]);
	},
	component: StatementsPage,
});

// Owners see what a property earned, and tenants what they were charged and paid
function StatementsPage() {
	return useUserRole() === "tenant" ? (
		<TenantStatement />
	) : (
		<IncomeStatements />
	);
}

function IncomeStatements() {
	const { scopeId, scopeLabel } = usePropertyScope();
	const { data: payments } = useSuspenseQuery(paymentsQueryOptions(scopeId));
	const { data: jobs } = useSuspenseQuery(maintenanceQueryOptions(scopeId));

	const allStatements = getStatements(payments, jobs);
	const activeYears = allStatements.map((statement) =>
		statement.month.slice(0, 4),
	);
	// Starts on the latest year with any activity
	const [year, setYear] = useState(activeYears[0] ?? "");
	// The chosen year stays listed when switching to a property without it
	const years = [...new Set([...activeYears, year])]
		.filter(Boolean)
		.sort()
		.reverse();

	const statements = allStatements.filter((statement) =>
		statement.month.startsWith(year),
	);
	const totals = getStatementTotals(statements);

	return (
		<main className="flex flex-col gap-6 px-4 py-6 md:px-6">
			<PageHeader
				title="Statements"
				description={`${scopeLabel} · Rent and bills received each month, minus completed maintenance.`}
			>
				<AllPropertiesButton />
			</PageHeader>

			{allStatements.length > 0 && (
				<div className="flex flex-col gap-3 sm:flex-row">
					<FilterSelect
						value={year}
						onChange={setYear}
						label="Filter by year"
						allLabel="All years"
						options={years.map((value) => ({ value, label: value }))}
					/>
				</div>
			)}

			{allStatements.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<FileTextIcon className="mb-3 size-8 text-muted-foreground" />
					<p className="font-medium">No statements yet</p>
					<p className="text-sm text-muted-foreground">
						They appear here once you record payments or complete maintenance.
					</p>
				</div>
			) : statements.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<p className="font-medium">No matching statements</p>
					<p className="text-sm text-muted-foreground">Try a different year.</p>
				</div>
			) : (
				<div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
					<table className="w-full min-w-[720px] text-sm">
						<thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
							<tr>
								<th className="px-3 py-2 font-medium">Month</th>
								<th className="px-3 py-2 text-right font-medium">
									Rent and bills
								</th>
								<th className="px-3 py-2 text-right font-medium">
									Maintenance
								</th>
								<th className="px-3 py-2 text-right font-medium">Net income</th>
								<th className="px-3 py-2 text-right font-medium">
									Deposits (not in net)
								</th>
							</tr>
						</thead>
						<tbody>
							{statements.map((statement) => (
								<tr key={statement.month} className="border-b">
									<td className="px-3 py-2 font-medium whitespace-nowrap">
										{formatMonth(statement.month)}
									</td>
									<MoneyCell amount={statement.income} />
									<MoneyCell amount={statement.expenses} />
									<MoneyCell amount={statement.net} isNet />
									<MoneyCell amount={statement.deposits} />
								</tr>
							))}
						</tbody>
						<tfoot className="bg-muted/40 font-medium">
							<tr>
								<td className="px-3 py-2">Total</td>
								<MoneyCell amount={totals.income} />
								<MoneyCell amount={totals.expenses} />
								<MoneyCell amount={totals.net} isNet />
								<MoneyCell amount={totals.deposits} />
							</tr>
						</tfoot>
					</table>
				</div>
			)}
		</main>
	);
}

// A net loss is shown in red
function MoneyCell({
	amount,
	isNet = false,
}: {
	amount: number;
	isNet?: boolean;
}) {
	return (
		<td
			className={cn(
				"px-3 py-2 text-right whitespace-nowrap tabular-nums",
				isNet && "font-medium",
				isNet && amount < 0 && "text-destructive",
			)}
		>
			{formatMoney(amount)}
		</td>
	);
}
