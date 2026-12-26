import { PencilIcon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import ReadingForm, { type MeterReading } from "./reading-form";

export default function EditReadingDialog({
	reading,
}: {
	reading: MeterReading;
}) {
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<ActionButton icon={PencilIcon} tooltip="Edit reading" color="blue" />
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<ReadingForm
					reading={reading}
					onCancel={() => setOpen(false)}
					onSaved={() => setOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}
