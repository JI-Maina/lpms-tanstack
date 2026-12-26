import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { MenuDialogProps } from "#/components/shared/menu-dialog-props";
import { deleteUnit } from "#/data/units";
import { Button } from "../ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { FieldError } from "../ui/field";

export default function DeleteUnitDialog({
	unit,
	open,
	onOpenChange,
	onCloseAutoFocus,
}: {
	unit: { id: string; name: string };
} & MenuDialogProps) {
	const queryClient = useQueryClient();
	const [isDeleting, setIsDeleting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	function handleOpenChange(nextOpen: boolean) {
		onOpenChange(nextOpen);
		setError(null);
	}

	async function handleDelete() {
		setIsDeleting(true);
		setError(null);

		try {
			await deleteUnit({ data: { id: unit.id } });
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ["properties"] }),
				queryClient.invalidateQueries({ queryKey: ["tenants"] }),
				queryClient.invalidateQueries({ queryKey: ["maintenance"] }),
				queryClient.invalidateQueries({ queryKey: ["bills"] }),
				queryClient.invalidateQueries({ queryKey: ["balances"] }),
			]);
		} catch (error) {
			console.error(error);
			setError(
				error instanceof Error
					? error.message
					: "Could not delete the unit. Please try again.",
			);
			setIsDeleting(false);
			return;
		}

		onOpenChange(false);
		setIsDeleting(false);
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent onCloseAutoFocus={onCloseAutoFocus}>
				<DialogHeader>
					<DialogTitle>Delete Unit</DialogTitle>
					<DialogDescription>
						This will permanently delete{" "}
						<span className="font-medium text-foreground">{unit.name}</span>.
						Its maintenance records are kept. This can't be undone.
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
