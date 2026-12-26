import type { ReactNode } from "react";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "../ui/card";

export default function DashboardCard({
	title,
	action,
	children,
}: {
	title: string;
	action?: ReactNode;
	children: ReactNode;
}) {
	return (
		<Card className="min-w-0">
			<CardHeader>
				<CardTitle>
					<h2>{title}</h2>
				</CardTitle>
				{action && <CardAction>{action}</CardAction>}
			</CardHeader>
			<CardContent className="flex flex-1 flex-col">{children}</CardContent>
		</Card>
	);
}

export function EmptyText({ children }: { children: ReactNode }) {
	return <p className="py-6 text-center text-muted-foreground">{children}</p>;
}
