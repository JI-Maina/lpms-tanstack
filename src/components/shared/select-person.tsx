import { CheckIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import Search from "#/components/shared/search";
import { cn } from "#/lib/utils";
import { Button } from "../ui/button";
import {
	DialogClose,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { FieldError } from "../ui/field";

type Person = {
	id: string;
	name: string;
	email: string;
	phoneNumber: string | null;
	idNumber?: string | null;
	note?: string;
};

// Rendered inside a dialog: search for someone, select them and add them,
// or switch to creating someone new
export default function SelectPerson({
	personType,
	title,
	description,
	emptyText,
	submitLabel,
	people,
	isPending,
	isError,
	onAdd,
	onCreateNew,
}: {
	personType: "tenant" | "caretaker";
	title: string;
	description: string;
	emptyText: string;
	submitLabel: string;
	people: Person[];
	isPending: boolean;
	isError: boolean;
	// Throw to show the error in the dialog
	onAdd: (personId: string) => Promise<void>;
	onCreateNew: () => void;
}) {
	const [query, setQuery] = useState("");
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [isAdding, setIsAdding] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const normalizedQuery = query.trim().toLowerCase();
	const filteredPeople = people.filter((person) =>
		[person.name, person.email, person.phoneNumber, person.idNumber]
			.join(" ")
			.toLowerCase()
			.includes(normalizedQuery),
	);
	// Someone hidden by the search can't be submitted by accident
	const selected = filteredPeople.find((person) => person.id === selectedId);

	async function handleAdd() {
		if (!selected) return;

		setIsAdding(true);
		setSubmitError(null);

		try {
			await onAdd(selected.id);
		} catch (error) {
			console.error(error);
			setSubmitError(
				error instanceof Error
					? error.message
					: `Could not add the ${personType}. Please try again.`,
			);
			setIsAdding(false);
		}
	}

	return (
		<div className="grid min-w-0 gap-4">
			<DialogHeader>
				<DialogTitle>{title}</DialogTitle>
				<DialogDescription>{description}</DialogDescription>
			</DialogHeader>

			{isPending ? (
				<p className="py-8 text-center text-muted-foreground">
					Loading {personType}s...
				</p>
			) : isError ? (
				<FieldError>Could not load {personType}s. Please try again.</FieldError>
			) : people.length <= 0 ? (
				<div className="rounded-lg border border-dashed px-4 py-8 text-center">
					<p className="font-medium">No available {personType}s</p>
					<p className="text-muted-foreground">{emptyText}</p>
				</div>
			) : (
				<>
					<Search
						value={query}
						onChange={setQuery}
						placeholder={
							personType === "tenant"
								? "Search by name, email, phone or ID"
								: "Search by name, email or phone"
						}
						className="sm:w-full"
					/>
					{filteredPeople.length <= 0 ? (
						<p className="py-6 text-center text-muted-foreground">
							No matching {personType}s
						</p>
					) : (
						<ul className="max-h-64 divide-y overflow-y-auto rounded-lg border">
							{filteredPeople.map((person) => {
								const isSelected = person.id === selectedId;

								return (
									<li key={person.id}>
										<button
											type="button"
											aria-pressed={isSelected}
											onClick={() => setSelectedId(person.id)}
											className={cn(
												"flex w-full items-center gap-3 px-3 py-2 text-left outline-none hover:bg-muted/50 focus-visible:bg-muted",
												isSelected && "bg-muted",
											)}
										>
											<span className="min-w-0 flex-1">
												<span className="block truncate font-medium">
													{person.name}
												</span>
												<span className="block truncate text-xs text-muted-foreground">
													{[person.phoneNumber, person.email, person.note]
														.filter(Boolean)
														.join(" · ")}
												</span>
											</span>
											{isSelected && <CheckIcon className="size-4 shrink-0" />}
										</button>
									</li>
								);
							})}
						</ul>
					)}
				</>
			)}

			<Button
				type="button"
				variant="outline"
				disabled={isAdding}
				onClick={onCreateNew}
			>
				<PlusIcon />
				Create new {personType}
			</Button>

			{submitError && <FieldError>{submitError}</FieldError>}

			<DialogFooter>
				<DialogClose asChild>
					<Button type="button" variant="outline">
						Cancel
					</Button>
				</DialogClose>
				<Button
					type="button"
					disabled={!selected || isAdding}
					onClick={handleAdd}
				>
					{isAdding ? "Adding..." : submitLabel}
				</Button>
			</DialogFooter>
		</div>
	);
}
