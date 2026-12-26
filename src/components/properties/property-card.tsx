import { Link } from "@tanstack/react-router";
import {
	ArrowRightIcon,
	Building2Icon,
	DropletsIcon,
	LandPlotIcon,
	LayersIcon,
	ScaleIcon,
	UserIcon,
	WalletIcon,
} from "lucide-react";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import type { Property } from "#/db/schema/properties";
import { useCanManage } from "#/hooks/use-can-manage";
import { getDebtSummary, type TenantBalance } from "#/lib/balances";
import { getAccountSummary, type PaymentAccount } from "#/lib/payment-accounts";
import { cn } from "#/lib/utils";
import DeletePropertyDialog from "./delete-property";
import EditPropertyDialog from "./edit-property";

type Props = {
	// Only admins get the owner's name
	property: Property & { units: number; ownerName: string | null };
	balances: TenantBalance[];
	accounts: PaymentAccount[];
};

export default function PropertyCard({ property, balances, accounts }: Props) {
	const canManage = useCanManage();
	const debt = getDebtSummary(balances);

	return (
		<Card className="relative gap-0 py-0 transition-shadow hover:shadow-md hover:ring-primary/40 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
			<div className="relative h-32 w-full overflow-hidden bg-accent">
				{property.imageUrl ? (
					<img
						src={property.imageUrl}
						alt={property.name}
						className="size-full object-cover"
					/>
				) : (
					<div className="flex size-full items-center justify-center">
						<Building2Icon className="size-12 text-primary/60" />
					</div>
				)}
				<span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium capitalize shadow-sm">
					{property.type}
				</span>
			</div>

			<CardHeader className="pt-4">
				<div className="flex min-w-0 items-center justify-between gap-3">
					<CardTitle className="truncate text-lg font-semibold">
						{/* The link covers the whole card, so clicking anywhere opens it */}
						<Link
							to="/dashboard/$propertyId"
							params={{ propertyId: property.id }}
							className="outline-none after:absolute after:inset-0"
						>
							{property.name}
						</Link>
					</CardTitle>
					{property.ownerName && (
						<CardDescription className="flex max-w-1/2 shrink-0 items-center gap-1.5">
							<UserIcon className="size-3.5 shrink-0" />
							<span className="truncate">Owned by {property.ownerName}</span>
						</CardDescription>
					)}
				</div>
				<CardDescription className="flex items-center gap-1.5">
					<LandPlotIcon className="size-3.5 shrink-0" />
					<span className="truncate">
						{property.lrl || "No land reference"}
					</span>
				</CardDescription>
			</CardHeader>

			<CardContent className="grid flex-1 grid-cols-3 gap-3 py-4">
				<Stat
					icon={Building2Icon}
					label="Units"
					value={String(property.units)}
				/>
				<Stat
					icon={LayersIcon}
					label="Floors"
					value={property.floors == null ? "—" : String(property.floors)}
				/>
				<Stat
					icon={DropletsIcon}
					label="Water rate"
					value={
						property.waterRatePerUnit ? `KSh ${property.waterRatePerUnit}` : "—"
					}
				/>
				<p
					className={cn(
						"col-span-3 flex items-center gap-1.5",
						debt.hasDebt
							? "font-medium text-destructive"
							: "text-muted-foreground",
					)}
				>
					<ScaleIcon className="size-3.5 shrink-0" />
					{debt.text}
				</p>
				<p className="col-span-3 flex min-w-0 items-center gap-1.5 text-muted-foreground">
					<WalletIcon className="size-3.5 shrink-0" />
					<span className="truncate">
						{accounts.length > 0
							? getAccountSummary(accounts[0])
							: "No payment details"}
					</span>
					{accounts.length > 1 && (
						<span className="shrink-0">+{accounts.length - 1} more</span>
					)}
				</p>
			</CardContent>

			<CardFooter className="justify-between py-2">
				<span
					aria-hidden="true"
					className="inline-flex items-center gap-1.5 font-medium"
				>
					View details
					<ArrowRightIcon className="size-4 transition-transform group-hover/card:translate-x-0.5" />
				</span>
				{/* Above the card link so these stay clickable */}
				{canManage && (
					<div className="relative z-10 flex items-center gap-1">
						<EditPropertyDialog property={property} />
						<DeletePropertyDialog property={property} />
					</div>
				)}
			</CardFooter>
		</Card>
	);
}

function Stat({
	icon: Icon,
	label,
	value,
}: {
	icon: typeof Building2Icon;
	label: string;
	value: string;
}) {
	return (
		<div className="min-w-0">
			<div className="flex items-center gap-1.5 text-muted-foreground">
				<Icon className="size-3.5 shrink-0" />
				<span className="truncate text-xs">{label}</span>
			</div>
			<p className="mt-0.5 truncate font-medium">{value}</p>
		</div>
	);
}
