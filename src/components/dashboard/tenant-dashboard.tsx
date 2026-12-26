import { DoorOpenIcon } from "lucide-react";
import type { TenantDashboardData } from "#/data/tenant-dashboard";
import { getUnitNames, type TenantBalance } from "#/lib/balances";
import { formatMoney } from "#/lib/format";
import { getAccountText } from "#/lib/payment-accounts";
import { cn } from "#/lib/utils";
import AccountLines from "../payment-accounts/account-lines";
import CopyButton from "../shared/copy-button";
import { Card, CardContent } from "../ui/card";
import DashboardCard, { EmptyText } from "./dashboard-card";
import DashboardRow from "./dashboard-row";

// Only about the tenant's own units and balances. Their invoices, payments and
// statement are on the same pages as everyone else's
export default function TenantDashboard({
	data,
}: {
	data: TenantDashboardData;
}) {
	const { units, balances, properties } = data;

	if (units.length <= 0 && balances.length <= 0) {
		return (
			<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
				<DoorOpenIcon className="mb-3 size-8 text-muted-foreground" />
				<p className="font-medium">You're not in a unit</p>
				<p className="text-sm text-muted-foreground">
					Your rent and balance appear here once your landlord adds you to one.
				</p>
			</div>
		);
	}

	// A paybill can ask for the unit's name. With several units it depends on
	// which one they are paying for
	function getUnitName(propertyId: string) {
		const balance = balances.find((item) => item.property.id === propertyId);

		return balance?.units.length === 1 ? balance.units[0].name : undefined;
	}

	return (
		<>
			{balances.length > 0 && (
				<section
					aria-label="What you owe"
					className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
				>
					{balances.map((item) => (
						<Balance key={item.property.id} item={item} />
					))}
				</section>
			)}

			<div className="grid items-start gap-6 lg:grid-cols-2">
				{properties.map((property) => (
					<DashboardCard
						key={property.id}
						title={
							properties.length === 1
								? "How to pay"
								: `How to pay at ${property.name}`
						}
					>
						{property.accounts.length <= 0 ? (
							<EmptyText>
								No payment details yet. Ask {property.contact.name} how to pay.
							</EmptyText>
						) : (
							<ul className="divide-y rounded-lg border">
								{property.accounts.map((account) => (
									<li key={account.id} className="px-3 pt-2 pb-1">
										<AccountLines
											account={account}
											unitName={getUnitName(property.id)}
										/>
										<div className="flex justify-end">
											<CopyButton
												value={getAccountText(
													account,
													getUnitName(property.id),
												)}
												label="Copy"
												showText
											/>
										</div>
									</li>
								))}
							</ul>
						)}
					</DashboardCard>
				))}

				<DashboardCard title={units.length > 1 ? "Your units" : "Your unit"}>
					{units.length <= 0 ? (
						<EmptyText>You're not in a unit now</EmptyText>
					) : (
						<ul className="divide-y">
							{units.map((unit) => (
								<li key={unit.id} className="py-3 first:pt-0 last:pb-0">
									<p className="font-medium">{unit.name}</p>
									<p className="mb-2 text-xs text-muted-foreground">
										{unit.property.name}
									</p>
									<dl className="grid gap-1 text-sm">
										<Detail label="Rent a month" amount={unit.rent} />
										<Detail label="Deposit" amount={unit.deposit} />
										<Detail label="Deposit paid" amount={unit.depositPaid} />
									</dl>
								</li>
							))}
						</ul>
					)}
				</DashboardCard>

				{properties.length > 0 && (
					<DashboardCard title="Who to contact">
						<ul className="divide-y">
							{properties.map(({ id, name, contact }) => (
								<DashboardRow
									key={id}
									title={contact.name}
									details={`${contact.role} · ${name}`}
									value={
										contact.phoneNumber ? (
											<a
												href={`tel:${contact.phoneNumber.replace(/\s/g, "")}`}
												className="underline underline-offset-4"
											>
												{contact.phoneNumber}
											</a>
										) : (
											"No phone number"
										)
									}
								/>
							))}
						</ul>
					</DashboardCard>
				)}
			</div>
		</>
	);
}

function Detail({ label, amount }: { label: string; amount: string }) {
	return (
		<div className="flex justify-between gap-3">
			<dt className="text-muted-foreground">{label}</dt>
			<dd className="font-medium tabular-nums">
				{formatMoney(Number(amount))}
			</dd>
		</div>
	);
}

function Balance({ item }: { item: TenantBalance }) {
	const amount = Number(item.balance);

	return (
		<Card>
			<CardContent className="space-y-1">
				<p className="text-muted-foreground">
					{amount > 0
						? "You owe"
						: amount < 0
							? "You're in credit"
							: "Nothing owed"}
				</p>
				<p
					className={cn(
						"font-heading text-2xl font-semibold tracking-tight",
						amount > 0 && "text-destructive",
					)}
				>
					{formatMoney(Math.abs(amount))}
				</p>
				<p className="text-xs text-muted-foreground">
					{getUnitNames(item)} · {item.property.name}
					{item.hasMovedOut && " · Moved out"}
				</p>
			</CardContent>
		</Card>
	);
}
