import { PencilIcon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import MaintenanceForm, { type Maintenance } from "./maintenance-form";

export default function EditMaintenanceDialog({
	maintenance,
}: {
	maintenance: Maintenance;
}) {
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<ActionButton
					icon={PencilIcon}
					tooltip="Edit maintenance"
					color="blue"
				/>
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<MaintenanceForm
					maintenance={maintenance}
					onCancel={() => setOpen(false)}
					onSaved={() => setOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}
