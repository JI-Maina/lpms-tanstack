import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import PaymentForm from "./payment-form";

export default function AddPaymentDialog({
	propertyId,
}: {
	propertyId?: string;
}) {
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button>
					<PlusIcon />
					Add Payment
				</Button>
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<PaymentForm
					propertyId={propertyId}
					onCancel={() => setOpen(false)}
					onSaved={() => setOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}
