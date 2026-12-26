import { useQueryClient } from "@tanstack/react-query";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import { deleteMeterReading } from "#/data/meter-readings";
import { getErrorMessage } from "#/lib/errors";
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
import type { MeterReading } from "./reading-form";

export default function DeleteReadingDialog({
	reading,
}: {
	reading: MeterReading;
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
			await deleteMeterReading({ data: { id: reading.id } });
			await queryClient.invalidateQueries({ queryKey: ["bills"] });
		} catch (error) {
			console.error(error);
			setError(
				getErrorMessage(
					error,
					"Could not delete the reading. Please try again.",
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
				<ActionButton icon={Trash2Icon} tooltip="Delete reading" color="red" />
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Delete Reading</DialogTitle>
					<DialogDescription>
						This will permanently delete the reading of{" "}
						<span className="font-medium text-foreground">
							{Number(reading.reading)}
						</span>{" "}
						for {reading.unit.name} on {formatDate(reading.readingDate)}
						{reading.billAmount &&
							`, and its water bill of ${formatMoney(Number(reading.billAmount))}`}
						. If there is a later reading, its bill is worked out again. This
						can't be undone.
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
