import { useQueryClient } from "@tanstack/react-query";
import { UserMinusIcon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import type { MenuDialogProps } from "#/components/shared/menu-dialog-props";
import { removeTenantFromUnit } from "#/data/tenants";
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

// Has its own button, unless a menu opens it through menuDialog
export default function RemoveTenantDialog({
	tenant,
	unit,
	propertyId,
	menuDialog,
}: {
	tenant: { id: string; name: string };
	unit: { id: string; name: string };
	propertyId: string;
	menuDialog?: MenuDialogProps;
}) {
	const queryClient = useQueryClient();
	const [isOpen, setIsOpen] = useState(false);
	const [isRemoving, setIsRemoving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const open = menuDialog?.open ?? isOpen;
	const setOpen = menuDialog?.onOpenChange ?? setIsOpen;

	function handleOpenChange(nextOpen: boolean) {
		setOpen(nextOpen);
		setError(null);
	}

	async function handleRemove() {
		setIsRemoving(true);
		setError(null);

		try {
			await removeTenantFromUnit({
				data: { unitId: unit.id, tenantId: tenant.id },
			});
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: ["properties", propertyId],
				}),
				queryClient.invalidateQueries({ queryKey: ["tenants"] }),
				queryClient.invalidateQueries({ queryKey: ["balances"] }),
			]);
		} catch (error) {
			console.error(error);
			setError(
				error instanceof Error
					? error.message
					: "Could not remove the tenant. Please try again.",
			);
			setIsRemoving(false);
			return;
		}

		setOpen(false);
		setIsRemoving(false);
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			{!menuDialog && (
				<DialogTrigger asChild>
					<ActionButton
						icon={UserMinusIcon}
						tooltip={`Remove ${tenant.name} from ${unit.name}`}
						color="amber"
					/>
				</DialogTrigger>
			)}
			<DialogContent onCloseAutoFocus={menuDialog?.onCloseAutoFocus}>
				<DialogHeader>
					<DialogTitle>Remove Tenant from Unit</DialogTitle>
					<DialogDescription>
						Remove{" "}
						<span className="font-medium text-foreground">{tenant.name}</span>{" "}
						from unit{" "}
						<span className="font-medium text-foreground">{unit.name}</span>?
						The unit becomes vacant. The tenant and their payment history are
						kept.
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
