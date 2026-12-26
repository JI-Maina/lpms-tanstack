import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { UsersIcon } from "lucide-react";
import { useState } from "react";
import AllPropertiesButton from "#/components/shared/all-properties-button";
import PageHeader from "#/components/shared/page-header";
import Search from "#/components/shared/search";
import CreateTenantDialog from "#/components/tenants/create-tenant-dialog";
import EditTenantDialog from "#/components/tenants/edit-tenant";
import RemoveTenantDialog from "#/components/tenants/remove-tenant";
import { tenantsQueryOptions } from "#/data/querries";
import { usePropertyScope } from "#/hooks/use-property-scope";

export const Route = createFileRoute("/dashboard/$propertyId/tenants/")({
	loaderDeps: ({ search }) => ({ all: search.all }),
	loader: async ({ context, params, deps }) => {
		const scopeId = deps.all ? undefined : params.propertyId;
		await context.queryClient.query(tenantsQueryOptions(scopeId));
	},
	component: TenantsPage,
});

function TenantsPage() {
	const navigate = Route.useNavigate();
	const { all, property, scopeId, scopeLabel } = usePropertyScope();
	const { data: tenants } = useSuspenseQuery(tenantsQueryOptions(scopeId));
	const [query, setQuery] = useState("");
	// A tenant has a row for each of their units
	const tenantCount = new Set(tenants.map((tenant) => tenant.id)).size;

	const normalizedQuery = query.trim().toLowerCase();
	const filteredTenants = tenants.filter((tenant) =>
		[
			tenant.name,
			tenant.email,
			tenant.phoneNumber,
			tenant.idNumber,
			tenant.unit?.name,
			tenant.property?.name,
		]
			.join(" ")
			.toLowerCase()
			.includes(normalizedQuery),
	);

	return (
		<main className="flex flex-col gap-6 px-4 py-6 md:px-6">
			<PageHeader
				title="Tenants"
				description={`${scopeLabel} · ${
					tenantCount === 1 ? "1 tenant" : `${tenantCount} tenants`
				}`}
			>
				<AllPropertiesButton />
				<Search
					value={query}
					onChange={setQuery}
					placeholder="Search tenants"
				/>
				{/* A new tenant has no unit yet, so they only show under all properties */}
				{property && (
					<CreateTenantDialog
						propertyId={property.id}
						onCreated={() => navigate({ search: { all: true } })}
					/>
				)}
			</PageHeader>

			{tenants.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<UsersIcon className="mb-3 size-8 text-muted-foreground" />
					<p className="font-medium">No tenants yet</p>
					<p className="text-sm text-muted-foreground">
						{all
							? "Create your first tenant to get started."
							: "Add tenants to this property's units from its overview."}
					</p>
				</div>
			) : filteredTenants.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<p className="font-medium">No matching tenants</p>
					<p className="text-sm text-muted-foreground">
						Try a different name, phone, ID number, unit, or property.
					</p>
				</div>
			) : (
				<div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
					<table className="w-full min-w-[720px] text-sm">
						<thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
							<tr>
								<th className="px-3 py-2 font-medium">Name</th>
								<th className="px-3 py-2 font-medium">Phone</th>
								<th className="px-3 py-2 font-medium">ID number</th>
								<th className="px-3 py-2 font-medium">Unit</th>
								<th className="px-3 py-2 font-medium">Property</th>
								<th className="px-3 py-2 text-right font-medium">Actions</th>
							</tr>
						</thead>
						<tbody>
							{filteredTenants.map((tenant) => (
								<tr
									key={`${tenant.id}-${tenant.unit?.id}`}
									className="h-14 border-b last:border-0"
								>
									<td className="px-3 py-2">
										<p className="font-medium">{tenant.name}</p>
										<p className="text-xs text-muted-foreground">
											{tenant.email}
										</p>
									</td>
									<td className="px-3 py-2">{tenant.phoneNumber || "—"}</td>
									<td className="px-3 py-2">{tenant.idNumber || "—"}</td>
									<td className="px-3 py-2">
										{tenant.unit?.name ?? (
											<span className="text-muted-foreground">No unit</span>
										)}
									</td>
									<td className="px-3 py-2">
										{tenant.property ? (
											<Link
												to="/dashboard/$propertyId"
												params={{ propertyId: tenant.property.id }}
												className="underline-offset-4 hover:underline"
											>
												{tenant.property.name}
											</Link>
										) : (
											"—"
										)}
									</td>
									<td className="px-3 py-2">
										<div className="flex items-center justify-end gap-1">
											{tenant.unit && tenant.property && (
												<RemoveTenantDialog
													tenant={tenant}
													unit={tenant.unit}
													propertyId={tenant.property.id}
												/>
											)}
											<EditTenantDialog
												tenant={tenant}
												propertyId={tenant.property?.id}
											/>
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
