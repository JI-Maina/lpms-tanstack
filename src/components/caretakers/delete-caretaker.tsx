import { useQueryClient } from "@tanstack/react-query";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import { deleteCaretaker } from "#/data/caretakers";
import { Button } from "../ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "../ui/dialog";
import { FieldError } from "../ui/field";

export default function DeleteCaretakerModal({
	caretaker,
}: {
	caretaker: { id: string; name: string; properties: { name: string }[] };
}) {
	const queryClient = useQueryClient();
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
			await deleteCaretaker({ data: { id: caretaker.id } });
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ["caretakers"] }),
				queryClient.invalidateQueries({ queryKey: ["properties"] }),
			]);
		} catch (error) {
			console.error(error);
			setError("Could not delete the caretaker. Please try again.");
			setIsDeleting(false);
			return;
		}

		setOpen(false);
		setIsDeleting(false);
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<ActionButton
					icon={Trash2Icon}
					tooltip={`Delete ${caretaker.name}`}
					color="red"
				/>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Delete Caretaker</DialogTitle>
					<DialogDescription>
						This will permanently delete{" "}
						<span className="font-medium text-foreground">
							{caretaker.name}
						</span>
						.{" "}
						{caretaker.properties.length > 0 &&
							`${caretaker.properties.map((item) => item.name).join(", ")} will have no caretaker. `}
						This can't be undone.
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
