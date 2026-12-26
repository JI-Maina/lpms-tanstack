import { HistoryIcon } from "lucide-react";
import ActionButton from "#/components/shared/action-button";
import type { TenantBalance } from "#/lib/balances";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import TenantHistory from "./tenant-history";

export default function ViewHistoryDialog({
	tenant,
}: {
	tenant: TenantBalance;
}) {
	return (
		<Dialog>
			<DialogTrigger asChild>
				<ActionButton icon={HistoryIcon} tooltip="View history" color="blue" />
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<TenantHistory
					tenantId={tenant.tenantId}
					tenantName={tenant.tenantName}
					propertyId={tenant.property.id}
				/>
			</DialogContent>
		</Dialog>
	);
}
