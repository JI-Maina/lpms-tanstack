import {
	maintenanceStatusLabels,
	type MaintenanceStatus as Status,
} from "#/lib/schemas/maintenance";
import { cn } from "#/lib/utils";

const colors: Record<Status, string> = {
	pending: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
	in_progress: "bg-blue-500/15 text-blue-800 dark:text-blue-300",
	done: "bg-green-500/15 text-green-800 dark:text-green-300",
};

export default function MaintenanceStatus({ status }: { status: Status }) {
	return (
		<span
			className={cn(
				"inline-flex rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
				colors[status],
			)}
		>
			{maintenanceStatusLabels[status]}
		</span>
	);
}
