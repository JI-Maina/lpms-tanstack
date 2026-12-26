import { PencilIcon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import type { PaymentAccount } from "#/lib/payment-accounts";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import PaymentAccountForm from "./payment-account-form";

export default function EditPaymentAccountDialog({
	account,
}: {
	account: PaymentAccount;
}) {
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<ActionButton
					icon={PencilIcon}
					tooltip="Edit payment details"
					color="blue"
				/>
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<PaymentAccountForm
					propertyId={account.propertyId}
					account={account}
					onCancel={() => setOpen(false)}
					onSaved={() => setOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}
