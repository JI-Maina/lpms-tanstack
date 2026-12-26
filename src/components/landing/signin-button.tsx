import { Link } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";
import { useSignOut } from "#/hooks/use-sign-out";
import { authClient, useSession } from "#/lib/auth-client";

export default function SigninButton() {
	const session = useSession();
	const signOut = useSignOut();

	if (session.data) {
		return (
			<div className="flex items-center gap-3">
				<Link
					to="/dashboard"
					className="capitalize text-primary transition-colors hover:text-foreground"
				>
					{session.data.user.name}
				</Link>
				<Button variant="secondary" size="sm" onClick={signOut}>
					Log Out
				</Button>
			</div>
		);
	}

	return (
		<Button
			variant="ghost"
			size="sm"
			className="text-muted-foreground hover:text-foreground"
			onClick={async () =>
				await authClient.signIn.social({
					provider: "google",
					callbackURL: "/dashboard",
				})
			}
		>
			Log In
		</Button>
	);
}
