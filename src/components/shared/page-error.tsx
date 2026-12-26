import {
	type ErrorComponentProps,
	Link,
	useRouter,
	useRouterState,
} from "@tanstack/react-router";
import { TriangleAlertIcon } from "lucide-react";
import { Button } from "../ui/button";

export default function PageError({ error }: ErrorComponentProps) {
	const router = useRouter();
	const isLoading = useRouterState({ select: (state) => state.isLoading });

	return (
		<main className="flex min-h-[80svh] flex-col items-center justify-center px-4 text-center">
			<TriangleAlertIcon className="mb-3 size-10 text-destructive" />
			<h1 className="font-heading text-xl font-semibold">
				Something went wrong
			</h1>
			<p className="mt-1 mb-5 max-w-sm text-sm text-muted-foreground">
				We couldn't load this page. Check your connection and try again.
			</p>
			<div className="flex gap-2">
				{/* Loads the page's data again, then shows the page */}
				<Button disabled={isLoading} onClick={() => router.invalidate()}>
					{isLoading ? "Trying again..." : "Try again"}
				</Button>
				<Button asChild variant="outline">
					<Link to="/dashboard">Go to dashboard</Link>
				</Button>
			</div>

			{/* The real reason can include database details, so users don't see it */}
			{import.meta.env.DEV && (
				<pre className="mt-6 max-w-full overflow-x-auto rounded-lg bg-muted p-3 text-left text-xs">
					{error instanceof Error ? error.message : String(error)}
				</pre>
			)}
		</main>
	);
}
