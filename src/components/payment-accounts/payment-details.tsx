import CopyButton from "#/components/shared/copy-button";
import { getAccountText, type PaymentAccount } from "#/lib/payment-accounts";
import AccountLines from "./account-lines";
import AddPaymentAccountDialog from "./add-payment-account";
import DeletePaymentAccountDialog from "./delete-payment-account";
import EditPaymentAccountDialog from "./edit-payment-account";

// The section on a property's page where its payment details are managed
export default function PaymentDetails({
	propertyId,
	accounts,
}: {
	propertyId: string;
	accounts: PaymentAccount[];
}) {
	return (
		<section className="flex flex-col gap-3">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h2 className="font-heading text-base font-semibold tracking-tight">
					Payment details
				</h2>
				<AddPaymentAccountDialog propertyId={propertyId} />
			</div>

			{accounts.length <= 0 ? (
				<p className="rounded-xl border border-dashed px-4 py-4 text-center text-sm text-muted-foreground">
					Add a paybill, till, bank account or phone number, so tenants know
					where to pay.
				</p>
			) : (
				<ul className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
					{accounts.map((account) => (
						<li
							key={account.id}
							className="flex flex-col justify-between gap-1 rounded-xl border bg-card shadow-sm"
						>
							<div className="px-4 pt-3">
								<AccountLines account={account} />
							</div>
							<div className="flex justify-end gap-1 px-2 pb-1.5">
								<CopyButton
									value={getAccountText(account)}
									label="Copy payment details"
								/>
								<EditPaymentAccountDialog account={account} />
								<DeletePaymentAccountDialog account={account} />
							</div>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}
