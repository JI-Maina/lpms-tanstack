import { getAccountLines, type PaymentAccount } from "#/lib/payment-accounts";

// Pass the unit's name when the details are for one tenant
export default function AccountLines({
	account,
	unitName,
}: {
	account: PaymentAccount;
	unitName?: string;
}) {
	return (
		<dl className="grid gap-1 text-sm">
			{getAccountLines(account, unitName).map(({ label, value }) => (
				<div key={label} className="flex justify-between gap-3">
					<dt className="shrink-0 text-muted-foreground">{label}</dt>
					<dd className="min-w-0 text-right font-medium wrap-break-word">
						{value}
					</dd>
				</div>
			))}
		</dl>
	);
}
