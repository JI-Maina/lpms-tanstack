import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { useCanManage } from "#/hooks/use-can-manage";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import CaretakerForm from "./caretaker-form";

export default function CreateCaretakerModal() {
	const canManage = useCanManage();
	const [open, setOpen] = useState(false);

	if (!canManage) return null;

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button>
					<PlusIcon />
					Create Caretaker
				</Button>
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<CaretakerForm
					onCancel={() => setOpen(false)}
					onSaved={() => setOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}
