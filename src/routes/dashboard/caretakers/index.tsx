import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { UsersIcon } from "lucide-react";
import { useState } from "react";
import CreateCaretakerModal from "#/components/caretakers/create-caretaker";
import DeleteCaretakerModal from "#/components/caretakers/delete-caretaker";
import EditCaretakerModal from "#/components/caretakers/edit-caretaker";
import PageHeader from "#/components/shared/page-header";
import Search from "#/components/shared/search";
import { caretakersQueryOptions } from "#/data/querries";

export const Route = createFileRoute("/dashboard/caretakers/")({
	loader: async ({ context }) => {
		await context.queryClient.query(caretakersQueryOptions);
	},
	component: CaretakersPage,
});

function CaretakersPage() {
	const { data: caretakers } = useSuspenseQuery(caretakersQueryOptions);
	const [query, setQuery] = useState("");

	const normalizedQuery = query.trim().toLowerCase();
	const filteredCaretakers = caretakers.filter((caretaker) =>
		[
			caretaker.name,
			caretaker.email,
			caretaker.phoneNumber,
			...caretaker.properties.map((property) => property.name),
		]
			.join(" ")
			.toLowerCase()
			.includes(normalizedQuery),
	);

	return (
		<main className="flex flex-col gap-6 px-4 py-6 md:px-6">
			<PageHeader
				title="Caretakers"
				description={
					caretakers.length === 1
						? "1 caretaker"
						: `${caretakers.length} caretakers`
				}
			>
				<Search
					value={query}
					onChange={setQuery}
					placeholder="Search caretakers"
				/>
				<CreateCaretakerModal />
			</PageHeader>

			{caretakers.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<UsersIcon className="mb-3 size-8 text-muted-foreground" />
					<p className="font-medium">No caretakers yet</p>
					<p className="text-sm text-muted-foreground">
						Create your first caretaker to get started.
					</p>
				</div>
			) : filteredCaretakers.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<p className="font-medium">No matching caretakers</p>
					<p className="text-sm text-muted-foreground">
						Try a different name, email, phone, or property.
					</p>
				</div>
			) : (
				<div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
					<table className="w-full min-w-[640px] text-sm">
						<thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
							<tr>
								<th className="px-3 py-2 font-medium">Name</th>
								<th className="px-3 py-2 font-medium">Phone</th>
								<th className="px-3 py-2 font-medium">Properties</th>
								<th className="px-3 py-2 text-right font-medium">Actions</th>
							</tr>
						</thead>
						<tbody>
							{filteredCaretakers.map((caretaker) => (
								<tr key={caretaker.id} className="border-b last:border-0">
									<td className="px-3 py-2">
										<p className="font-medium">{caretaker.name}</p>
										<p className="text-xs text-muted-foreground">
											{caretaker.email}
										</p>
									</td>
									<td className="px-3 py-2">{caretaker.phoneNumber || "—"}</td>
									<td className="px-3 py-2">
										{caretaker.properties.length <= 0 ? (
											<span className="text-muted-foreground">None</span>
										) : (
											<div className="flex flex-wrap gap-x-3 gap-y-1">
												{caretaker.properties.map((property) => (
													<Link
														key={property.id}
														to="/dashboard/properties/$propertyId"
														params={{ propertyId: property.id }}
														className="underline-offset-4 hover:underline"
													>
														{property.name}
													</Link>
												))}
											</div>
										)}
									</td>
									<td className="px-3 py-2">
										<div className="flex items-center justify-end gap-1">
											<EditCaretakerModal caretaker={caretaker} />
											<DeleteCaretakerModal caretaker={caretaker} />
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
