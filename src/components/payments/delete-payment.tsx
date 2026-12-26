import { useQueryClient } from "@tanstack/react-query";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import { deletePayment } from "#/data/payments";
import { formatDate, formatMoney } from "#/lib/format";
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
import type { Payment } from "./payment-form";

export default function DeletePaymentDialog({ payment }: { payment: Payment }) {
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
			await deletePayment({ data: { id: payment.id } });
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ["payments"] }),
				queryClient.invalidateQueries({ queryKey: ["balances"] }),
			]);
		} catch (error) {
			console.error(error);
			setError("Could not delete the payment. Please try again.");
			setIsDeleting(false);
			return;
		}

		setOpen(false);
		setIsDeleting(false);
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<ActionButton icon={Trash2Icon} tooltip="Delete payment" color="red" />
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Delete Payment</DialogTitle>
					<DialogDescription>
						This will permanently delete the payment of{" "}
						<span className="font-medium text-foreground">
							{formatMoney(Number(payment.amount))}
						</span>{" "}
						from {payment.tenantName ?? "an unknown tenant"} on{" "}
						{formatDate(payment.paymentDate)}. This can't be undone.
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
