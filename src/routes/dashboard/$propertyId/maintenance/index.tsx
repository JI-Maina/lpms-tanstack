import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { WrenchIcon } from "lucide-react";
import { useState } from "react";
import AddMaintenanceDialog from "#/components/maintenance/add-maintenance";
import DeleteMaintenanceDialog from "#/components/maintenance/delete-maintenance";
import EditMaintenanceDialog from "#/components/maintenance/edit-maintenance";
import type { Maintenance } from "#/components/maintenance/maintenance-form";
import MaintenanceStatus from "#/components/maintenance/maintenance-status";
import AllPropertiesButton from "#/components/shared/all-properties-button";
import FilterSelect from "#/components/shared/filter-select";
import PageHeader from "#/components/shared/page-header";
import Search from "#/components/shared/search";
import { maintenanceQueryOptions } from "#/data/querries";
import { useCanManage } from "#/hooks/use-can-manage";
import { usePropertyScope } from "#/hooks/use-property-scope";
import { formatDate, formatMoney } from "#/lib/format";
import {
	maintenanceStatuses,
	maintenanceStatusLabels,
	maintenanceTypeLabels,
} from "#/lib/schemas/maintenance";

export const Route = createFileRoute("/dashboard/$propertyId/maintenance/")({
	loaderDeps: ({ search }) => ({ all: search.all }),
	loader: async ({ context, params, deps }) => {
		const scopeId = deps.all ? undefined : params.propertyId;
		await context.queryClient.query(maintenanceQueryOptions(scopeId));
	},
	component: MaintenancePage,
});

const statusOptions = maintenanceStatuses.map((status) => ({
	value: status,
	label: maintenanceStatusLabels[status],
}));

function getUnitLabel(job: Maintenance) {
	if (job.unit) return job.unit.name;
	if (job.deletedUnitName) return `${job.deletedUnitName} (deleted)`;
	return "Whole property";
}

function getSummary(jobs: Maintenance[]) {
	const open = jobs.filter((job) => job.status !== "done").length;
	const spent = jobs
		.filter((job) => job.status === "done")
		.reduce((total, job) => total + Number(job.fee ?? 0), 0);

	return [
		jobs.length === 1 ? "1 job" : `${jobs.length} jobs`,
		`${open} open`,
		`${formatMoney(spent)} spent`,
	].join(" · ");
}

function MaintenancePage() {
	const canManage = useCanManage();
	const { scopeId, scopeLabel } = usePropertyScope();
	const { data: jobs } = useSuspenseQuery(maintenanceQueryOptions(scopeId));
	const [query, setQuery] = useState("");
	const [status, setStatus] = useState("");

	const normalizedQuery = query.trim().toLowerCase();
	const filteredJobs = jobs.filter(
		(job) =>
			(!status || job.status === status) &&
			[
				job.description,
				maintenanceTypeLabels[job.type],
				job.property.name,
				getUnitLabel(job),
			]
				.join(" ")
				.toLowerCase()
				.includes(normalizedQuery),
	);

	return (
		<main className="flex flex-col gap-6 px-4 py-6 md:px-6">
			<PageHeader
				title="Maintenance"
				description={`${scopeLabel} · ${getSummary(filteredJobs)}`}
			>
				<AllPropertiesButton />
				<Search
					value={query}
					onChange={setQuery}
					placeholder="Search maintenance"
				/>
				<AddMaintenanceDialog propertyId={scopeId} />
			</PageHeader>

			{jobs.length > 0 && (
				<div className="flex flex-col gap-3 sm:flex-row">
					<FilterSelect
						value={status}
						onChange={setStatus}
						label="Filter by status"
						allLabel="All statuses"
						options={statusOptions}
					/>
				</div>
			)}

			{jobs.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<WrenchIcon className="mb-3 size-8 text-muted-foreground" />
					<p className="font-medium">No maintenance yet</p>
					<p className="text-sm text-muted-foreground">
						Add a job for a unit or a whole property.
					</p>
				</div>
			) : filteredJobs.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<p className="font-medium">No matching maintenance</p>
					<p className="text-sm text-muted-foreground">
						Try a different search or status.
					</p>
				</div>
			) : (
				<div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
					<table className="w-full min-w-[820px] text-sm">
						<thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
							<tr>
								<th className="px-3 py-2 font-medium">Date</th>
								<th className="px-3 py-2 font-medium">Location</th>
								<th className="px-3 py-2 font-medium">Work</th>
								<th className="px-3 py-2 font-medium">Status</th>
								<th className="px-3 py-2 font-medium">Cost</th>
								<th className="px-3 py-2 text-right font-medium">Actions</th>
							</tr>
						</thead>
						<tbody>
							{filteredJobs.map((job) => (
								<tr key={job.id} className="border-b last:border-0">
									<td className="px-3 py-2 whitespace-nowrap">
										{formatDate(job.date)}
									</td>
									<td className="px-3 py-2">
										<p className="font-medium">{getUnitLabel(job)}</p>
										<Link
											to="/dashboard/$propertyId"
											params={{ propertyId: job.property.id }}
											className="text-xs text-muted-foreground underline-offset-4 hover:underline"
										>
											{job.property.name}
										</Link>
									</td>
									<td className="max-w-80 px-3 py-2">
										<p className="break-words whitespace-pre-line">
											{job.description}
										</p>
										<p className="text-xs text-muted-foreground">
											{maintenanceTypeLabels[job.type]}
										</p>
									</td>
									<td className="px-3 py-2">
										<MaintenanceStatus status={job.status} />
									</td>
									<td className="px-3 py-2 whitespace-nowrap">
										{job.fee === null ? "—" : formatMoney(Number(job.fee))}
									</td>
									<td className="px-3 py-2">
										<div className="flex items-center justify-end gap-1">
											<EditMaintenanceDialog maintenance={job} />
											{canManage && (
												<DeleteMaintenanceDialog maintenance={job} />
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
