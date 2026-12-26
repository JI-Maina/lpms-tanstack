import { getRouteApi } from "@tanstack/react-router";
import { canManageProperties } from "#/lib/roles";

const dashboardRoute = getRouteApi("/dashboard");

// For hiding buttons under /dashboard. The server functions check the role too
export function useCanManage() {
	return canManageProperties(useUserRole());
}

export function useUserRole() {
	return dashboardRoute.useRouteContext().user.role;
}
