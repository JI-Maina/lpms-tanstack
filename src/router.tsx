import { QueryClient } from "@tanstack/react-query";
import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import Loading from "#/components/shared/loading";
import NotFound from "#/components/shared/not-found";
import PageError from "#/components/shared/page-error";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { staleTime: 30_000 } },
	});

	const router = createTanStackRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreload: "intent",
		defaultPreloadStaleTime: 0,
		// For each page. Without these, a page that loads or fails would replace
		// its whole layout, including the dashboard's sidebar
		defaultPendingComponent: Loading,
		defaultErrorComponent: PageError,
		defaultNotFoundComponent: NotFound,
		// Fast pages open without a spinner, and once it shows, it stays long
		// enough not to flash
		defaultPendingMs: 200,
		defaultPendingMinMs: 200,
	});

	setupRouterSsrQueryIntegration({ router, queryClient });

	return router;
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
