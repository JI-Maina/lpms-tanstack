import { redirect } from "@tanstack/react-router";
import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { auth } from "#/lib/auth";
import { canManageProperties } from "#/lib/roles";
import { normalizePath } from "#/lib/utils";

const PUBLIC_PATHS = new Set(["/", "/about", "/login", "/register"]);

function isPublicRoute(pathname: string) {
	const path = normalizePath(pathname);
	return PUBLIC_PATHS.has(path) || path.startsWith("/api/auth");
}

function isInternalRequest(pathname: string) {
	return (
		pathname.startsWith("/_tanstack") ||
		pathname.startsWith("/assets") ||
		pathname.includes(".")
	);
}

export const authMiddleware = createMiddleware().server(
	async ({ next, pathname, handlerType }) => {
		// Server function RPC (loginFn, etc.) — auth is enforced per-function, not here.
		if (handlerType === "serverFn") {
			return next();
		}

		if (isPublicRoute(pathname) || isInternalRequest(pathname)) {
			return next();
		}

		const session = await auth.api.getSession({ headers: getRequestHeaders() });

		if (!session) {
			throw redirect({
				to: "/login",
				search: { redirect: pathname },
			});
		}

		return next({ context: { session } });
	},
);

export const authFnMiddleware = createMiddleware({ type: "function" }).server(
	async ({ next }) => {
		const session = await auth.api.getSession({ headers: getRequestHeaders() });

		if (!session) {
			throw redirect({
				to: "/login",
				search: { redirect: undefined },
			});
		}

		return next({ context: { session } });
	},
);

// For creating things: checking who owns a record can't protect new ones
export const managerFnMiddleware = createMiddleware({ type: "function" })
	.middleware([authFnMiddleware])
	.server(async ({ next, context }) => {
		if (!canManageProperties(context.session.user.role)) {
			throw new Error("Only property owners can do this");
		}

		return next();
	});
