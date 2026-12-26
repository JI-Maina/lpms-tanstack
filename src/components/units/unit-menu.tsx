import {
	DropletIcon,
	EllipsisIcon,
	HistoryIcon,
	PencilIcon,
	ReceiptTextIcon,
	ScrollTextIcon,
	Trash2Icon,
	UserMinusIcon,
	UserPlusIcon,
	WalletIcon,
	WrenchIcon,
} from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import TenantHistory from "#/components/balances/tenant-history";
import BillForm from "#/components/bills/bill-form";
import ReadingForm from "#/components/bills/reading-form";
import CreateInvoicesForm from "#/components/invoices/create-invoices-form";
import MaintenanceForm from "#/components/maintenance/maintenance-form";
import PaymentForm from "#/components/payments/payment-form";
import ActionButton from "#/components/shared/action-button";
import type { MenuDialogProps } from "#/components/shared/menu-dialog-props";
import RemoveTenantDialog from "#/components/tenants/remove-tenant";
import { useCanManage } from "#/hooks/use-can-manage";
import { Dialog, DialogContent } from "../ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import AddTenantDialog from "./add-tenant";
import DeleteUnitDialog from "./delete-unit";
import EditUnitDialog, { type Unit } from "./edit-unit";

type UnitDialog =
	| "reading"
	| "bill"
	| "invoice"
	| "payment"
	| "history"
	| "maintenance"
	| "add-tenant"
	| "remove-tenant"
	| "edit"
	| "delete";

// Everything that can be done with a unit, for the units table
export default function UnitMenu({
	unit,
}: {
	unit: Unit & {
		propertyId: string;
		tenant: { id: string; user: { name: string } | null } | null;
	};
}) {
	const canManage = useCanManage();
	const [openDialog, setOpenDialog] = useState<UnitDialog | null>(null);
	const menuButtonRef = useRef<HTMLButtonElement>(null);

	const tenant = unit.tenant && {
		id: unit.tenant.id,
		name: unit.tenant.user?.name ?? "this tenant",
	};

	function closeDialog() {
		setOpenDialog(null);
	}

	function getDialogProps(dialog: UnitDialog): MenuDialogProps {
		return {
			open: openDialog === dialog,
			onOpenChange: (open) => setOpenDialog(open ? dialog : null),
			onCloseAutoFocus: () => menuButtonRef.current?.focus(),
		};
	}

	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger asChild ref={menuButtonRef}>
					<ActionButton
						icon={EllipsisIcon}
						tooltip={`Actions for ${unit.name}`}
					/>
				</DropdownMenuTrigger>
				<DropdownMenuContent
					align="end"
					className="min-w-40"
					onCloseAutoFocus={(event) => {
						// Otherwise the menu button takes focus from the dialog
						if (openDialog) event.preventDefault();
					}}
				>
					<DropdownMenuItem onSelect={() => setOpenDialog("reading")}>
						<DropletIcon />
						Record reading
					</DropdownMenuItem>
					{unit.tenant && (
						<>
							<DropdownMenuItem onSelect={() => setOpenDialog("bill")}>
								<ReceiptTextIcon />
								Add bill
							</DropdownMenuItem>
							<DropdownMenuItem onSelect={() => setOpenDialog("invoice")}>
								<ScrollTextIcon />
								Create invoice
							</DropdownMenuItem>
							<DropdownMenuItem onSelect={() => setOpenDialog("payment")}>
								<WalletIcon />
								Record payment
							</DropdownMenuItem>
							<DropdownMenuItem onSelect={() => setOpenDialog("history")}>
								<HistoryIcon />
								View history
							</DropdownMenuItem>
						</>
					)}
					<DropdownMenuSeparator />
					<DropdownMenuItem onSelect={() => setOpenDialog("maintenance")}>
						<WrenchIcon />
						Add maintenance
					</DropdownMenuItem>
					{unit.tenant ? (
						<DropdownMenuItem onSelect={() => setOpenDialog("remove-tenant")}>
							<UserMinusIcon />
							Remove tenant
						</DropdownMenuItem>
					) : (
						<DropdownMenuItem onSelect={() => setOpenDialog("add-tenant")}>
							<UserPlusIcon />
							Add tenant
						</DropdownMenuItem>
					)}
					<DropdownMenuItem onSelect={() => setOpenDialog("edit")}>
						<PencilIcon />
						Edit unit
					</DropdownMenuItem>
					{canManage && (
						<>
							<DropdownMenuSeparator />
							<DropdownMenuItem
								variant="destructive"
								onSelect={() => setOpenDialog("delete")}
							>
								<Trash2Icon />
								Delete unit
							</DropdownMenuItem>
						</>
					)}
				</DropdownMenuContent>
			</DropdownMenu>

			<MenuDialog {...getDialogProps("reading")}>
				<ReadingForm unit={unit} onCancel={closeDialog} onSaved={closeDialog} />
			</MenuDialog>
			<MenuDialog {...getDialogProps("bill")}>
				<BillForm unit={unit} onCancel={closeDialog} onSaved={closeDialog} />
			</MenuDialog>
			<MenuDialog {...getDialogProps("invoice")}>
				<CreateInvoicesForm
					unit={unit}
					onCancel={closeDialog}
					onSaved={closeDialog}
				/>
			</MenuDialog>
			<MenuDialog {...getDialogProps("maintenance")}>
				<MaintenanceForm
					unit={unit}
					onCancel={closeDialog}
					onSaved={closeDialog}
				/>
			</MenuDialog>
			<AddTenantDialog
				unit={unit}
				propertyId={unit.propertyId}
				{...getDialogProps("add-tenant")}
			/>
			<EditUnitDialog
				unit={unit}
				propertyId={unit.propertyId}
				{...getDialogProps("edit")}
			/>
			{tenant && (
				<>
					<MenuDialog {...getDialogProps("payment")}>
						<PaymentForm
							payer={{
								tenantId: tenant.id,
								tenantName: tenant.name,
								property: { id: unit.propertyId },
								units: [unit],
							}}
							onCancel={closeDialog}
							onSaved={closeDialog}
						/>
					</MenuDialog>
					<MenuDialog {...getDialogProps("history")}>
						<TenantHistory
							tenantId={tenant.id}
							tenantName={tenant.name}
							propertyId={unit.propertyId}
						/>
					</MenuDialog>
					<RemoveTenantDialog
						tenant={tenant}
						unit={unit}
						propertyId={unit.propertyId}
						menuDialog={getDialogProps("remove-tenant")}
					/>
				</>
			)}
			{canManage && (
				<DeleteUnitDialog unit={unit} {...getDialogProps("delete")} />
			)}
		</>
	);
}

function MenuDialog({
	children,
	open,
	onOpenChange,
	onCloseAutoFocus,
}: { children: ReactNode } & MenuDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				className="max-h-[90vh] overflow-y-auto sm:max-w-md"
				onCloseAutoFocus={onCloseAutoFocus}
			>
				{children}
			</DialogContent>
		</Dialog>
	);
}
