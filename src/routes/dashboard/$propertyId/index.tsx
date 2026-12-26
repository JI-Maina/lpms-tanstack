import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
	ArrowLeftIcon,
	Building2Icon,
	DropletsIcon,
	LandPlotIcon,
	LayersIcon,
	ScaleIcon,
} from "lucide-react";
import { useState } from "react";
import BalanceText from "#/components/balances/balance-text";
import PropertyCaretakerModal from "#/components/caretakers/property-caretaker";
import RemoveCaretakerModal from "#/components/caretakers/remove-caretaker";
import PaymentDetails from "#/components/payment-accounts/payment-details";
import Search from "#/components/shared/search";
import { Button } from "#/components/ui/button";
import AddUnitDialog from "#/components/units/add-unit";
import UnitMenu from "#/components/units/unit-menu";
import {
	balancesQueryOptions,
	paymentAccountsQueryOptions,
	propertyQueryOptions,
} from "#/data/querries";
import { getDebtSummary } from "#/lib/balances";

export const Route = createFileRoute("/dashboard/$propertyId/")({
	loader: async ({ context, params }) => {
		await Promise.all([
			context.queryClient.query(propertyQueryOptions(params.propertyId)),
			context.queryClient.query(balancesQueryOptions(params.propertyId)),
			context.queryClient.query(paymentAccountsQueryOptions(params.propertyId)),
		]);
	},
	errorComponent: PropertyDetailsError,
	component: PropertyDetailsPage,
});

function PropertyDetailsError() {
	return (
		<main className="flex flex-col gap-4 px-4 py-6 md:px-6">
			<Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
				<Link to="/dashboard/properties">
					<ArrowLeftIcon />
					Back to properties
				</Link>
			</Button>
			<div className="rounded-xl border border-dashed px-4 py-16 text-center">
				<p className="font-medium">Property not found</p>
				<p className="text-sm text-muted-foreground">
					This property may have been deleted or you do not have access to it.
				</p>
			</div>
		</main>
	);
}

function formatUnitType(type: string) {
	return type
		.split("_")
		.map((part, index) =>
			index === 0 ? part[0].toUpperCase() + part.slice(1) : part,
		)
		.join(" ");
}

function getTenantLabel(unit: {
	tenant: { user: { name: string } | null } | null;
}) {
	return unit.tenant?.user?.name || "Vacant";
}

function PropertyDetailsPage() {
	const { propertyId } = Route.useParams();
	const { data: property } = useSuspenseQuery(propertyQueryOptions(propertyId));
	const { data: balances } = useSuspenseQuery(balancesQueryOptions(propertyId));
	const { data: accounts } = useSuspenseQuery(
		paymentAccountsQueryOptions(propertyId),
	);
	const [query, setQuery] = useState("");
	const imageSrc = property.imageUrl || "/no-propertyfound.png";

	const normalizedQuery = query.trim().toLowerCase();
	const filteredUnits = property.units.filter((unit) =>
		[unit.name, formatUnitType(unit.type), getTenantLabel(unit)]
			.join(" ")
			.toLowerCase()
			.includes(normalizedQuery),
	);

	return (
		<main className="flex flex-col gap-4 px-4 py-5 md:px-6">
			<Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
				<Link to="/dashboard/properties">
					<ArrowLeftIcon />
					Back to properties
				</Link>
			</Button>

			<section className="rounded-xl border border-primary/20 bg-accent shadow-sm">
				<div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
					<div className="flex min-w-0 items-center gap-3">
						<img
							src={imageSrc}
							alt={property.name}
							className="size-16 shrink-0 rounded-lg object-cover ring-1 ring-foreground/10"
						/>
						<div className="min-w-0 space-y-1">
							<p className="text-xs font-medium capitalize text-muted-foreground">
								{property.type}
							</p>
							<h1 className="truncate font-heading text-xl font-semibold tracking-tight">
								{property.name}
							</h1>
							<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
								<span className="inline-flex items-center gap-1.5">
									<LandPlotIcon className="size-3.5" />
									{property.lrl || "No land reference"}
								</span>
								<div className="flex items-center gap-2">
									<span>
										Caretaker:{" "}
										<span className="font-medium text-foreground">
											{property.caretaker?.name || "None"}
										</span>
									</span>
									{property.caretaker ? (
										<RemoveCaretakerModal
											caretaker={property.caretaker}
											property={property}
										/>
									) : (
										<PropertyCaretakerModal property={property} />
									)}
								</div>
							</div>
						</div>
					</div>

					<AddUnitDialog propertyId={property.id} />
				</div>

				<div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-primary/20 px-4 py-2.5 text-sm">
					<InlineStat
						icon={Building2Icon}
						label="Units"
						value={String(property.units.length)}
					/>
					<InlineStat
						icon={LayersIcon}
						label="Floors"
						value={property.floors == null ? "—" : String(property.floors)}
					/>
					<InlineStat
						icon={DropletsIcon}
						label="Water rate"
						value={
							property.waterRatePerUnit
								? `KSh ${property.waterRatePerUnit}`
								: "—"
						}
					/>
					<Link
						to="/dashboard/$propertyId/balances"
						params={{ propertyId }}
						className="flex items-center gap-1.5 font-medium underline-offset-4 hover:underline"
					>
						<ScaleIcon className="size-3.5 text-muted-foreground" />
						{getDebtSummary(balances).text}
					</Link>
				</div>
			</section>

			<PaymentDetails propertyId={property.id} accounts={accounts} />

			<section className="flex flex-col gap-3">
				<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
					<h2 className="font-heading text-base font-semibold tracking-tight">
						Units
					</h2>
					{property.units.length > 0 && (
						<Search
							value={query}
							onChange={setQuery}
							placeholder="Search units or tenants"
						/>
					)}
				</div>
				{property.units.length <= 0 ? (
					<div className="rounded-xl border border-dashed px-4 py-10 text-center">
						<p className="font-medium">No units yet</p>
						<p className="text-sm text-muted-foreground">
							Add the first unit for this property.
						</p>
					</div>
				) : filteredUnits.length <= 0 ? (
					<div className="rounded-xl border border-dashed px-4 py-10 text-center">
						<p className="font-medium">No matching units</p>
						<p className="text-sm text-muted-foreground">
							Try a different unit name, type, or tenant.
						</p>
					</div>
				) : (
					<div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
						<table className="w-full min-w-[820px] text-sm">
							<thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
								<tr>
									<th className="px-3 py-2 font-medium">Image</th>
									<th className="px-3 py-2 font-medium">Name</th>
									<th className="px-3 py-2 font-medium">Tenant</th>
									<th className="px-3 py-2 font-medium">Size</th>
									<th className="px-3 py-2 font-medium">Deposit</th>
									<th className="px-3 py-2 font-medium">Rent</th>
									<th className="px-3 py-2 font-medium">Balance</th>
									<th className="px-3 py-2 text-right font-medium">Actions</th>
								</tr>
							</thead>
							<tbody>
								{filteredUnits.map((unit) => {
									const unitImage = unit.imageUrl || "/empty-unit.jpg";
									// Of whoever lives there now, not of earlier tenants
									const tenantBalance = balances.find(
										(item) => item.tenantId === unit.tenant?.id,
									);

									return (
										<tr key={unit.id} className="border-b last:border-0">
											<td className="px-3 py-2">
												<img
													src={unitImage}
													alt={unit.name}
													className="size-10 rounded-md object-cover"
												/>
											</td>
											<td className="px-3 py-2">
												<p className="font-medium">{unit.name}</p>
												<p className="text-xs text-muted-foreground">
													{formatUnitType(unit.type)}
												</p>
											</td>
											<td className="px-3 py-2">{getTenantLabel(unit)}</td>
											<td className="px-3 py-2">{unit.size} sq m</td>
											<td className="px-3 py-2">KSh {unit.deposit}</td>
											<td className="px-3 py-2">KSh {unit.rent}</td>
											<td className="px-3 py-2">
												{tenantBalance ? (
													<BalanceText balance={tenantBalance.balance} />
												) : (
													"—"
												)}
											</td>
											<td className="px-3 py-2">
												<div className="flex justify-end">
													<UnitMenu unit={unit} />
												</div>
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				)}
			</section>
		</main>
	);
}

function InlineStat({
	icon: Icon,
	label,
	value,
}: {
	icon: typeof Building2Icon;
	label: string;
	value: string;
}) {
	return (
		<div className="flex items-center gap-1.5">
			<Icon className="size-3.5 text-muted-foreground" />
			<span className="text-muted-foreground">{label}</span>
			<span className="font-medium">{value}</span>
		</div>
	);
}
