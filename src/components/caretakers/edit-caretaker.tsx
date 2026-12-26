import { PencilIcon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import CaretakerForm, { type EditableCaretaker } from "./caretaker-form";

export default function EditCaretakerModal({
	caretaker,
}: {
	caretaker: EditableCaretaker;
}) {
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<ActionButton
					icon={PencilIcon}
					tooltip={`Edit ${caretaker.name}`}
					color="blue"
				/>
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<CaretakerForm
					caretaker={caretaker}
					onCancel={() => setOpen(false)}
					onSaved={() => setOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}
