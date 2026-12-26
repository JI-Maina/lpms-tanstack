import { Link } from "@tanstack/react-router";
import { formatDate, formatMoney } from "#/lib/format";
import {
	type PaymentMethod,
	type PaymentType,
	paymentMethodLabels,
} from "#/lib/schemas/payment";
import { Button } from "../ui/button";
import DashboardCard, { EmptyText } from "./dashboard-card";

type Props = {
	payments: {
		id: string;
		paymentFor: PaymentType;
		paymentDate: string;
		amount: string;
		method: PaymentMethod;
		tenantName: string | null;
		propertyName: string;
		unitName: string;
	}[];
	// Any of the user's properties: the link shows all of their payments
	propertyId: string;
};

export default function RecentPayments({ payments, propertyId }: Props) {
	return (
		<DashboardCard
			title="Recent payments"
			action={
				<Button asChild variant="ghost" size="sm">
					<Link
						to="/dashboard/$propertyId/payments"
						params={{ propertyId }}
						search={{ all: true }}
					>
						All payments
					</Link>
				</Button>
			}
		>
			{payments.length <= 0 ? (
				<EmptyText>No payments yet</EmptyText>
			) : (
				<ul className="divide-y">
					{payments.map((payment) => (
						<li
							key={payment.id}
							className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
						>
							<div className="min-w-0">
								<p className="truncate font-medium">
									{payment.tenantName ?? "Unknown tenant"}
								</p>
								<p className="truncate text-xs text-muted-foreground">
									{payment.unitName}, {payment.propertyName}
								</p>
							</div>
							<div className="shrink-0 text-right">
								<p className="font-medium tabular-nums">
									{formatMoney(Number(payment.amount))}
								</p>
								<p className="text-xs text-muted-foreground">
									{payment.paymentFor === "deposit" && "Deposit · "}
									{paymentMethodLabels[payment.method]} ·{" "}
									{formatDate(payment.paymentDate)}
								</p>
							</div>
						</li>
					))}
				</ul>
			)}
		</DashboardCard>
	);
}
