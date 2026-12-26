import type { ReactNode } from "react";

// A list item with its main text on the left and a value on the right
export default function DashboardRow({
	title,
	details,
	value,
	valueDetails,
}: {
	title: string;
	details: string;
	value?: ReactNode;
	valueDetails?: string;
}) {
	return (
		<li className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
			<div className="min-w-0">
				<p className="truncate font-medium">{title}</p>
				<p className="truncate text-xs text-muted-foreground">{details}</p>
			</div>
			{value && (
				<div className="shrink-0 text-right">
					<div className="font-medium tabular-nums">{value}</div>
					{valueDetails && (
						<p className="text-xs text-muted-foreground">{valueDetails}</p>
					)}
				</div>
			)}
		</li>
	);
}
