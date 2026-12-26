import { useQueryClient } from "@tanstack/react-query";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import { deleteBill } from "#/data/bills";
import { getErrorMessage } from "#/lib/errors";
import { formatDate, formatMoney } from "#/lib/format";
import { billTypeLabels } from "#/lib/schemas/bill";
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
import type { Bill } from "./bill-form";

export default function DeleteBillDialog({ bill }: { bill: Bill }) {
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
			await deleteBill({ data: { id: bill.id } });
			await queryClient.invalidateQueries({ queryKey: ["bills"] });
		} catch (error) {
			console.error(error);
			setError(
				getErrorMessage(error, "Could not delete the bill. Please try again."),
			);
			setIsDeleting(false);
			return;
		}

		setOpen(false);
		setIsDeleting(false);
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<ActionButton icon={Trash2Icon} tooltip="Delete bill" color="red" />
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Delete Bill</DialogTitle>
					<DialogDescription>
						This will permanently delete the {billTypeLabels[bill.type]} bill of{" "}
						<span className="font-medium text-foreground">
							{formatMoney(Number(bill.amount))}
						</span>{" "}
						for {bill.tenantName} on {formatDate(bill.billDate)}. This can't be
						undone.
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
