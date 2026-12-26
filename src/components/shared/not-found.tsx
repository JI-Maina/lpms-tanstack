import { Link } from "@tanstack/react-router";
import { SearchXIcon } from "lucide-react";
import { Button } from "../ui/button";

export default function NotFound() {
	return (
		<main className="flex min-h-[80svh] flex-col items-center justify-center px-4 text-center">
			<SearchXIcon className="mb-3 size-10 text-muted-foreground" />
			<h1 className="font-heading text-xl font-semibold">Page not found</h1>
			<p className="mt-1 mb-5 max-w-sm text-sm text-muted-foreground">
				It may have been deleted, or you don't have access to it.
			</p>
			<Button asChild>
				<Link to="/dashboard">Go to dashboard</Link>
			</Button>
		</main>
	);
}
