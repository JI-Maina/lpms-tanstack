import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { Building2Icon } from "lucide-react";

import AddPropertyDialog from "#/components/properties/add-property";
import DeletePropertyDialog from "#/components/properties/delete-property";
import EditPropertyDialog from "#/components/properties/edit-property";
import { Button } from "#/components/ui/button";
import { getProperties } from "#/data/properties";
import { getSession } from "#/lib/auth.functions";
import { signOut } from "#/lib/auth-client";

export const Route = createFileRoute("/dashboard/")({
	beforeLoad: async ({ location }) => {
		const session = await getSession();
		if (!session) {
			throw redirect({
				to: "/login",
				search: { redirect: location.href },
			});
		}

		return { user: session.user };
	},
	loader: async () => {
		const properties = await getProperties();
		return { properties };
	},
	component: Dashboard,
});

function Dashboard() {
	const { properties } = Route.useLoaderData();
	const router = useRouter();

	return (
		<div className="p-8 max-w-4xl mx-auto">
			<nav className="flex justify-between items-center">
				<h1 className="text-4xl font-bold">Welcome to LPMS</h1>

				<div className="flex items-center gap-2">
					<AddPropertyDialog />
					<Button
						onClick={async () => {
							await signOut();
							await router.navigate({ to: "/" });
						}}
					>
						Logout
					</Button>
				</div>
			</nav>

			<section className="mt-8 ">
				<h2 className="mb-3 font-heading text-lg font-medium">
					Properties{" "}
					<span className="text-muted-foreground">({properties.length})</span>
				</h2>

				{properties.length <= 0 ? (
					<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-12 text-center">
						<Building2Icon className="mb-3 size-8 text-muted-foreground" />
						<p className="font-medium">No properties yet</p>
						<p className="text-sm text-muted-foreground">
							Add your first property to get started.
						</p>
					</div>
				) : (
					<ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-sm">
						{properties.map((property) => (
							<li
								key={property.id}
								className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
							>
								<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
									<Building2Icon className="size-4" />
								</div>
								<div className="min-w-0 flex-1">
									<p className="truncate font-medium">{property.name}</p>
									<p className="truncate text-sm text-muted-foreground">
										{property.units === 1
											? "1 unit"
											: `${property.units} units`}
										{property.lrl ? ` · ${property.lrl}` : ""}
									</p>
								</div>

								<div className="flex shrink-0 items-center gap-1">
									<EditPropertyDialog property={property} />
									<DeletePropertyDialog property={property} />
								</div>
							</li>
						))}
					</ul>
				)}
			</section>
		</div>
	);
}
