import { PencilIcon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import TenantForm, { type EditableTenant } from "./tenant-form";

export default function EditTenantDialog({
	tenant,
	propertyId,
}: {
	tenant: EditableTenant;
	propertyId?: string;
}) {
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<ActionButton
					icon={PencilIcon}
					tooltip={`Edit ${tenant.name}`}
					color="blue"
				/>
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<TenantForm
					tenant={tenant}
					propertyId={propertyId}
					onCancel={() => setOpen(false)}
					onSaved={() => setOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}
