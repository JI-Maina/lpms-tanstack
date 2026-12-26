import type { ReactNode } from "react";

// The green panel at the top of a list page. Children go on the right.
export default function PageHeader({
	title,
	description,
	children,
}: {
	title: string;
	description: string;
	children?: ReactNode;
}) {
	return (
		<section className="flex flex-col gap-4 rounded-xl border border-primary/20 bg-accent p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
			<div className="space-y-1">
				<h1 className="font-heading text-2xl font-semibold tracking-tight">
					{title}
				</h1>
				<p className="text-sm text-muted-foreground">{description}</p>
			</div>

			<div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:justify-end">
				{children}
			</div>
		</section>
	);
}
