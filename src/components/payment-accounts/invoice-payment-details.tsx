import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import CopyButton from "#/components/shared/copy-button";
import { paymentAccountsQueryOptions } from "#/data/querries";
import { useCanManage } from "#/hooks/use-can-manage";
import { buildPaymentMessage } from "#/lib/payment-accounts";
import { FieldError } from "../ui/field";
import AccountLines from "./account-lines";

type Props = {
	invoice: {
		billingMonth: string;
		totalAmount: string;
		property: { id: string; name: string };
		unit: { name: string };
	};
};

// Rendered inside the invoice dialog: how the tenant can pay it
export default function InvoicePaymentDetails({ invoice }: Props) {
	const canManage = useCanManage();
	const {
		data: accounts,
		isPending,
		isError,
	} = useQuery(paymentAccountsQueryOptions(invoice.property.id));

	if (isPending) {
		return <p className="text-sm text-muted-foreground">Loading...</p>;
	}

	if (isError) {
		return <FieldError>Could not load the payment details.</FieldError>;
	}

	if (accounts.length <= 0 && !canManage) {
		return (
			<p className="text-sm text-muted-foreground">
				No payment details yet. The property's owner can add them.
			</p>
		);
	}

	if (accounts.length <= 0) {
		return (
			<p className="text-sm text-muted-foreground">
				No payment details yet. Add them on{" "}
				<Link
					to="/dashboard/$propertyId"
					params={{ propertyId: invoice.property.id }}
					className="font-medium text-foreground underline underline-offset-4"
				>
					{invoice.property.name}
				</Link>
				.
			</p>
		);
	}

	return (
		<div className="grid gap-2">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h3 className="font-medium">How to pay</h3>
				<CopyButton
					value={buildPaymentMessage(invoice, accounts)}
					label="Copy payment details"
					showText
				/>
			</div>
			<ul className="divide-y rounded-lg border">
				{accounts.map((account) => (
					<li key={account.id} className="px-3 py-2">
						<AccountLines account={account} unitName={invoice.unit.name} />
					</li>
				))}
			</ul>
		</div>
	);
}
