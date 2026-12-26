import { PencilIcon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import BillForm, { type Bill } from "./bill-form";

export default function EditBillDialog({ bill }: { bill: Bill }) {
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<ActionButton icon={PencilIcon} tooltip="Edit bill" color="blue" />
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<BillForm
					bill={bill}
					onCancel={() => setOpen(false)}
					onSaved={() => setOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}
