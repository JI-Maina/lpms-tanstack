import { createFileRoute, redirect } from "@tanstack/react-router";
import Login from "#/components/login";
import { getSession } from "#/lib/auth.functions";
import { resolvePostLoginPath } from "#/lib/redirect";

export const Route = createFileRoute("/_auth/login")({
	validateSearch: (search: Record<string, unknown>) => ({
		redirect: typeof search.redirect === "string" ? search.redirect : undefined,
	}),
	beforeLoad: async ({ search }) => {
		const session = await getSession();
		if (session) {
			throw redirect({ href: resolvePostLoginPath(search.redirect) });
		}
	},
	component: LoginPage,
});

function LoginPage() {
	const { redirect: redirectTo } = Route.useSearch();

	return (
		<div className="flex min-h-screen items-center justify-center p-8">
			<div className="w-full max-w-sm space-y-6">
				<div className="space-y-2 text-center">
					<h1 className="text-4xl font-bold">Login</h1>
					<p className="text-sm text-muted-foreground">
						Sign in to continue to LPMS.
					</p>
				</div>
				<Login callbackURL={redirectTo} />
			</div>
		</div>
	);
}
