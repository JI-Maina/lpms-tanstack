import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import TenantForm from "./tenant-form";

export default function CreateTenantDialog({
	propertyId,
	onCreated,
}: {
	// The new tenant belongs to this property's owner
	propertyId: string;
	onCreated?: () => void;
}) {
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button>
					<PlusIcon />
					Create Tenant
				</Button>
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<TenantForm
					propertyId={propertyId}
					onCancel={() => setOpen(false)}
					onSaved={() => {
						setOpen(false);
						onCreated?.();
					}}
				/>
			</DialogContent>
		</Dialog>
	);
}
