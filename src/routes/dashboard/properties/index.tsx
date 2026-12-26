import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Building2Icon } from "lucide-react";
import { useMemo, useState } from "react";
import AddPropertyDialog from "#/components/properties/add-property";
import PropertyCard from "#/components/properties/property-card";
import PageHeader from "#/components/shared/page-header";
import Search from "#/components/shared/search";
import {
	balancesQueryOptions,
	paymentAccountsQueryOptions,
	propertiesQueryOptions,
} from "#/data/querries";
import { useCanManage } from "#/hooks/use-can-manage";

export const Route = createFileRoute("/dashboard/properties/")({
	beforeLoad: ({ context }) => {
		// Tenants only have the dashboard and their own records
		if (context.user.role === "tenant") {
			throw redirect({ to: "/dashboard" });
		}
	},
	loader: async ({ context }) => {
		await Promise.all([
			context.queryClient.query(propertiesQueryOptions),
			context.queryClient.query(balancesQueryOptions()),
			context.queryClient.query(paymentAccountsQueryOptions()),
		]);
	},
	component: PropertiesPage,
});

function PropertiesPage() {
	const { data: properties } = useSuspenseQuery(propertiesQueryOptions);
	const { data: balances } = useSuspenseQuery(balancesQueryOptions());
	const { data: accounts } = useSuspenseQuery(paymentAccountsQueryOptions());
	const canManage = useCanManage();
	const [query, setQuery] = useState("");

	const filteredProperties = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase();
		if (!normalizedQuery) {
			return properties;
		}

		return properties.filter((property) =>
			[property.name, property.lrl, property.type, property.ownerName]
				.join(" ")
				.toLowerCase()
				.includes(normalizedQuery),
		);
	}, [properties, query]);

	return (
		<main className="flex flex-col gap-6 px-4 py-6 md:px-6">
			<PageHeader
				title="Properties"
				description={
					properties.length === 1
						? "1 property"
						: `${properties.length} properties`
				}
			>
				<Search
					value={query}
					onChange={setQuery}
					placeholder="Search properties"
				/>
				<AddPropertyDialog />
			</PageHeader>

			{properties.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<Building2Icon className="mb-3 size-8 text-muted-foreground" />
					<p className="font-medium">No properties yet</p>
					{canManage && (
						<p className="text-sm text-muted-foreground">
							Add your first property to get started.
						</p>
					)}
				</div>
			) : filteredProperties.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<p className="font-medium">No matching properties</p>
					<p className="text-sm text-muted-foreground">
						Try a different name, land reference, or type.
					</p>
				</div>
			) : (
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
					{filteredProperties.map((property) => (
						<PropertyCard
							key={property.id}
							property={property}
							balances={balances.filter(
								(item) => item.property.id === property.id,
							)}
							accounts={accounts.filter(
								(account) => account.propertyId === property.id,
							)}
						/>
					))}
				</div>
			)}
		</main>
	);
}
