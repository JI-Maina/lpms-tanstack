import { useQueryClient } from "@tanstack/react-query";
import { UserMinusIcon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import { removeCaretakerFromProperty } from "#/data/caretakers";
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

export default function RemoveCaretakerModal({
	caretaker,
	property,
}: {
	// The caretaker's user, as returned with the property
	caretaker: { id: string; name: string };
	property: { id: string; name: string };
}) {
	const queryClient = useQueryClient();
	const [open, setOpen] = useState(false);
	const [isRemoving, setIsRemoving] = useState(false);
	const [error, setError] = useState<string | null>(null);

	function handleOpenChange(nextOpen: boolean) {
		setOpen(nextOpen);
		setError(null);
	}

	async function handleRemove() {
		setIsRemoving(true);
		setError(null);

		try {
			await removeCaretakerFromProperty({
				data: { propertyId: property.id, userId: caretaker.id },
			});
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ["properties"] }),
				queryClient.invalidateQueries({ queryKey: ["caretakers"] }),
			]);
		} catch (error) {
			console.error(error);
			setError(
				error instanceof Error
					? error.message
					: "Could not remove the caretaker. Please try again.",
			);
			setIsRemoving(false);
			return;
		}

		setOpen(false);
		setIsRemoving(false);
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<ActionButton
					icon={UserMinusIcon}
					tooltip={`Remove ${caretaker.name} from ${property.name}`}
					text="Remove"
					color="amber"
					variant="outline"
					size="sm"
				/>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Remove Caretaker from Property</DialogTitle>
					<DialogDescription>
						Remove{" "}
						<span className="font-medium text-foreground">
							{caretaker.name}
						</span>{" "}
						from{" "}
						<span className="font-medium text-foreground">{property.name}</span>
						? They stay in your caretakers list and keep any other properties.
					</DialogDescription>
				</DialogHeader>

				{error && <FieldError>{error}</FieldError>}

				<DialogFooter>
					<DialogClose asChild>
						<Button variant="outline">Cancel</Button>
					</DialogClose>
					<Button
						variant="destructive"
						disabled={isRemoving}
						onClick={handleRemove}
					>
						{isRemoving ? "Removing..." : "Remove"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
