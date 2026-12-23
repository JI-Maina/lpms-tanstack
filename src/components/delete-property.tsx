import { useRouter } from "@tanstack/react-router";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import { deleteProperty } from "#/data/properties";
import { Button } from "./ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "./ui/dialog";
import { FieldError } from "./ui/field";

export default function DeletePropertyDialog({
	property,
}: {
	property: { id: string; name: string };
}) {
	const router = useRouter();
	const [open, setOpen] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	function handleOpenChange(nextOpen: boolean) {
		setOpen(nextOpen);
		setError(null);
	}

	async function handleDelete() {
		setIsDeleting(true);
		setError(null);

		try {
			await deleteProperty({ data: { id: property.id } });
		} catch (error) {
			console.error(error);
			setError("Could not delete the property. Please try again.");
			setIsDeleting(false);
			return;
		}

		setOpen(false);
		setIsDeleting(false);
		await router.invalidate();
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					className="hover:bg-destructive/10 hover:text-destructive"
					aria-label={`Delete ${property.name}`}
				>
					<Trash2Icon />
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Delete Property</DialogTitle>
					<DialogDescription>
						This will permanently delete{" "}
						<span className="font-medium text-foreground">{property.name}</span>
						. This can't be undone.
					</DialogDescription>
				</DialogHeader>

				{error && <FieldError>{error}</FieldError>}

				<DialogFooter>
					<DialogClose asChild>
						<Button variant="outline">Cancel</Button>
					</DialogClose>
					<Button
						variant="destructive"
						disabled={isDeleting}
						onClick={handleDelete}
					>
						{isDeleting ? "Deleting..." : "Delete"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
