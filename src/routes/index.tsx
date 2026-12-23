import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Building2Icon } from "lucide-react";
import AddPropertyDialog from "#/components/add-property";
import DeletePropertyDialog from "#/components/delete-property";
import EditPropertyDialog from "#/components/edit-property";
import Login from "#/components/login";
import { Button } from "#/components/ui/button";
import db from "#/db";
import { property } from "#/db/schema";
import { signOut, useSession } from "#/lib/auth-client";

const getProperties = createServerFn({ method: "GET" }).handler(async () => {
	const properties = await db.select().from(property);
	return properties;
});

export const Route = createFileRoute("/")({
	loader: async () => {
		const properties = await getProperties();
		return { properties };
	},
	component: Home,
});

function Home() {
	const { properties } = Route.useLoaderData();
	const session = useSession();

	if (session.data) {
		return (
			<div className="p-8 max-w-4xl mx-auto">
				<nav className="flex justify-between items-center">
					<h1 className="text-4xl font-bold">Welcome to LPMS</h1>

					<div className="flex items-center gap-2">
						<AddPropertyDialog />
						<Button onClick={async () => await signOut()}>Logout</Button>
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
						<ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-xs">
							{properties.map((property) => (
								<li
									key={property.id}
									className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
								>
									<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
										<Building2Icon className="size-4" />
									</div>
									<span className="min-w-0 flex-1 truncate font-medium">
										{property.name}
									</span>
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

	return (
		<div className="p-8">
			<h1 className="text-4xl font-bold">Login</h1>

			<Login />
		</div>
	);
}
