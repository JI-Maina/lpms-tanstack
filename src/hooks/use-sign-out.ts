import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { signOut } from "#/lib/auth-client";

export function useSignOut() {
	const router = useRouter();
	const queryClient = useQueryClient();

	return async () => {
		await signOut();
		await router.navigate({ to: "/" });
		// Or going back to the dashboard would still show this user's data. After
		// leaving, because the dashboard would load it again
		queryClient.clear();
	};
}
