import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import PaymentAccountForm from "./payment-account-form";

export default function AddPaymentAccountDialog({
	propertyId,
}: {
	propertyId: string;
}) {
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button variant="outline" size="sm">
					<PlusIcon />
					Add payment details
				</Button>
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<PaymentAccountForm
					propertyId={propertyId}
					onCancel={() => setOpen(false)}
					onSaved={() => setOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}
