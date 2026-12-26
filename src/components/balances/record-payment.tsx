import { WalletIcon } from "lucide-react";
import { useState } from "react";
import PaymentForm from "#/components/payments/payment-form";
import ActionButton from "#/components/shared/action-button";
import type { TenantBalance } from "#/lib/balances";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";

export default function RecordPaymentDialog({
	tenant,
}: {
	tenant: TenantBalance;
}) {
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<ActionButton
					icon={WalletIcon}
					tooltip="Record payment"
					color="green"
				/>
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<PaymentForm
					payer={tenant}
					onCancel={() => setOpen(false)}
					onSaved={() => setOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}
