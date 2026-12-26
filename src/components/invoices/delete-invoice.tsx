import { useQueryClient } from "@tanstack/react-query";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import { deleteInvoice } from "#/data/invoices";
import { getErrorMessage } from "#/lib/errors";
import { formatMoney, formatMonth } from "#/lib/format";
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
import type { Invoice } from "./view-invoice";

export default function DeleteInvoiceDialog({ invoice }: { invoice: Invoice }) {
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
			await deleteInvoice({ data: { id: invoice.id } });
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ["invoices"] }),
				queryClient.invalidateQueries({ queryKey: ["bills"] }),
				queryClient.invalidateQueries({ queryKey: ["balances"] }),
			]);
		} catch (error) {
			console.error(error);
			setError(
				getErrorMessage(
					error,
					"Could not delete the invoice. Please try again.",
				),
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
				<ActionButton icon={Trash2Icon} tooltip="Delete invoice" color="red" />
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Delete Invoice</DialogTitle>
					<DialogDescription>
						This will delete {invoice.tenantName}'s{" "}
						{formatMonth(invoice.billingMonth.slice(0, 7))} invoice of{" "}
						<span className="font-medium text-foreground">
							{formatMoney(Number(invoice.totalAmount))}
						</span>
						. Its bills are kept, so you can correct them and create the invoice
						again.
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
