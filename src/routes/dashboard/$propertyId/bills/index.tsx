import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ReceiptTextIcon } from "lucide-react";
import { useState } from "react";
import AddBillDialog from "#/components/bills/add-bill";
import AddReadingDialog from "#/components/bills/add-reading";
import type { Bill } from "#/components/bills/bill-form";
import DeleteBillDialog from "#/components/bills/delete-bill";
import DeleteReadingDialog from "#/components/bills/delete-reading";
import EditBillDialog from "#/components/bills/edit-bill";
import EditReadingDialog from "#/components/bills/edit-reading";
import type { MeterReading } from "#/components/bills/reading-form";
import AllPropertiesButton from "#/components/shared/all-properties-button";
import FilterSelect from "#/components/shared/filter-select";
import PageHeader from "#/components/shared/page-header";
import RecordedBy from "#/components/shared/recorded-by";
import Search from "#/components/shared/search";
import { billsQueryOptions, meterReadingsQueryOptions } from "#/data/querries";
import { useCanManage } from "#/hooks/use-can-manage";
import { usePropertyScope } from "#/hooks/use-property-scope";
import { formatDate, formatMoney, formatMonth } from "#/lib/format";
import { type BillType, billTypeLabels, billTypes } from "#/lib/schemas/bill";
import { getWaterUsage } from "#/lib/water";

export const Route = createFileRoute("/dashboard/$propertyId/bills/")({
	loaderDeps: ({ search }) => ({ all: search.all }),
	loader: async ({ context, params, deps }) => {
		const scopeId = deps.all ? undefined : params.propertyId;
		await Promise.all([
			context.queryClient.query(billsQueryOptions(scopeId)),
			context.queryClient.query(meterReadingsQueryOptions(scopeId)),
		]);
	},
	component: BillsPage,
});

const typeOptions = billTypes.map((type) => ({
	value: type,
	label: billTypeLabels[type],
}));

type Row = {
	id: string;
	type: BillType;
	date: string;
	// Null for a reading that didn't lead to a bill
	amount: string | null;
	invoiceId: string | null;
	tenantName: string | null;
	recordedBy: string | null;
	property: { id: string; name: string };
	unit: { id: string; name: string };
	reading?: MeterReading;
	bill?: Bill;
};

// Water is listed by reading, so that readings without a bill are shown too
function getRows(
	bills: (Bill & { meterReadingId: string | null; invoiceId: string | null })[],
	readings: (MeterReading & { invoiceId: string | null })[],
): Row[] {
	const readingRows = readings.map((reading) => ({
		id: reading.id,
		type: "water" as const,
		date: reading.readingDate,
		amount: reading.billAmount,
		invoiceId: reading.invoiceId,
		tenantName: reading.tenantName,
		recordedBy: reading.recordedBy,
		property: reading.property,
		unit: reading.unit,
		reading,
	}));
	const billRows = bills
		.filter((bill) => bill.meterReadingId === null)
		.map((bill) => ({
			id: bill.id,
			type: bill.type,
			date: bill.billDate,
			amount: bill.amount,
			invoiceId: bill.invoiceId,
			tenantName: bill.tenantName,
			recordedBy: bill.recordedBy,
			property: bill.property,
			unit: bill.unit,
			bill,
		}));

	return [...readingRows, ...billRows].sort((a, b) =>
		b.date.localeCompare(a.date),
	);
}

function getReadingDetails(reading: MeterReading) {
	const number = Number(reading.reading);
	const usage =
		reading.previousReading === null
			? "first reading"
			: `${getWaterUsage(reading.previousReading, reading.reading)} units`;
	const newMeter =
		reading.newMeterStart === null
			? ""
			: ` · new meter from ${Number(reading.newMeterStart)}`;

	return `Reading ${number} · ${usage}${newMeter}`;
}

function getMonth(row: Row) {
	return row.date.slice(0, 7);
}

function getSummary(rows: Row[]) {
	const billed = rows.filter((row) => row.amount !== null);
	const total = billed.reduce((sum, row) => sum + Number(row.amount), 0);

	return `${billed.length === 1 ? "1 bill" : `${billed.length} bills`} · ${formatMoney(total)}`;
}

function BillsPage() {
	const canManage = useCanManage();
	const { scopeId, scopeLabel } = usePropertyScope();
	const { data: bills } = useSuspenseQuery(billsQueryOptions(scopeId));
	const { data: readings } = useSuspenseQuery(
		meterReadingsQueryOptions(scopeId),
	);
	const [query, setQuery] = useState("");
	const [month, setMonth] = useState("");
	const [type, setType] = useState("");

	const rows = getRows(bills, readings);

	// Newest first, like the bills. The chosen month stays listed even if its
	// last bill is deleted
	const months = [...new Set([...rows.map(getMonth), month])]
		.filter(Boolean)
		.sort()
		.reverse();

	const normalizedQuery = query.trim().toLowerCase();
	const filteredRows = rows.filter(
		(row) =>
			(!month || getMonth(row) === month) &&
			(!type || row.type === type) &&
			[
				row.tenantName,
				row.unit.name,
				row.property.name,
				billTypeLabels[row.type],
			]
				.join(" ")
				.toLowerCase()
				.includes(normalizedQuery),
	);

	return (
		<main className="flex flex-col gap-6 px-4 py-6 md:px-6">
			<PageHeader
				title="Bills"
				description={`${scopeLabel} · ${getSummary(filteredRows)}`}
			>
				<AllPropertiesButton />
				<Search value={query} onChange={setQuery} placeholder="Search bills" />
				<AddReadingDialog propertyId={scopeId} />
				<AddBillDialog propertyId={scopeId} />
			</PageHeader>

			{rows.length > 0 && (
				<div className="flex flex-col gap-3 sm:flex-row">
					<FilterSelect
						value={month}
						onChange={setMonth}
						label="Filter by month"
						allLabel="All months"
						options={months.map((value) => ({
							value,
							label: formatMonth(value),
						}))}
					/>
					<FilterSelect
						value={type}
						onChange={setType}
						label="Filter by type"
						allLabel="All types"
						options={typeOptions}
					/>
				</div>
			)}

			{rows.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<ReceiptTextIcon className="mb-3 size-8 text-muted-foreground" />
					<p className="font-medium">No bills yet</p>
					<p className="text-sm text-muted-foreground">
						Record a meter reading for water, or add a garbage or parking bill.
					</p>
				</div>
			) : filteredRows.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<p className="font-medium">No matching bills</p>
					<p className="text-sm text-muted-foreground">
						Try a different search, month, or type.
					</p>
				</div>
			) : (
				<div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
					<table className="w-full min-w-[820px] text-sm">
						<thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
							<tr>
								<th className="px-3 py-2 font-medium">Date</th>
								<th className="px-3 py-2 font-medium">Tenant</th>
								<th className="px-3 py-2 font-medium">Unit</th>
								<th className="px-3 py-2 font-medium">Bill for</th>
								<th className="px-3 py-2 font-medium">Amount</th>
								<th className="px-3 py-2 text-right font-medium">Actions</th>
							</tr>
						</thead>
						<tbody>
							{filteredRows.map((row) => (
								<tr key={row.id} className="border-b last:border-0">
									<td className="px-3 py-2 whitespace-nowrap">
										{formatDate(row.date)}
										<RecordedBy name={row.recordedBy} />
									</td>
									<td className="px-3 py-2 font-medium">
										{row.tenantName ?? "Vacant"}
									</td>
									<td className="px-3 py-2">
										<p>{row.unit.name}</p>
										<Link
											to="/dashboard/$propertyId"
											params={{ propertyId: row.property.id }}
											className="text-xs text-muted-foreground underline-offset-4 hover:underline"
										>
											{row.property.name}
										</Link>
									</td>
									<td className="px-3 py-2">
										<p>{billTypeLabels[row.type]}</p>
										{row.reading && (
											<p className="text-xs text-muted-foreground">
												{getReadingDetails(row.reading)}
											</p>
										)}
									</td>
									<td className="px-3 py-2 font-medium whitespace-nowrap">
										{row.amount === null
											? "—"
											: formatMoney(Number(row.amount))}
									</td>
									<td className="px-3 py-2">
										<div className="flex items-center justify-end gap-1">
											{row.invoiceId && (
												<span className="text-xs whitespace-nowrap text-muted-foreground">
													On an invoice
												</span>
											)}
											{!row.invoiceId && row.reading && (
												<>
													<EditReadingDialog reading={row.reading} />
													{canManage && (
														<DeleteReadingDialog reading={row.reading} />
													)}
												</>
											)}
											{!row.invoiceId && row.bill && (
												<>
													<EditBillDialog bill={row.bill} />
													{canManage && <DeleteBillDialog bill={row.bill} />}
												</>
											)}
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
