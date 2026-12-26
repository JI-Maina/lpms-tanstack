import { useQueryClient } from "@tanstack/react-query";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import { deletePaymentAccount } from "#/data/payment-accounts";
import { getAccountSummary, type PaymentAccount } from "#/lib/payment-accounts";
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

export default function DeletePaymentAccountDialog({
	account,
}: {
	account: PaymentAccount;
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
			await deletePaymentAccount({ data: { id: account.id } });
			await queryClient.invalidateQueries({ queryKey: ["payment-accounts"] });
		} catch (error) {
			console.error(error);
			setError("Could not delete the payment details. Please try again.");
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
					tooltip="Delete payment details"
					color="red"
				/>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Delete Payment Details</DialogTitle>
					<DialogDescription>
						This will remove{" "}
						<span className="font-medium text-foreground">
							{getAccountSummary(account)}
						</span>{" "}
						from this property. Payments you have recorded are kept.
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
