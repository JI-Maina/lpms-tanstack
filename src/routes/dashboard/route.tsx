import {
	createFileRoute,
	Outlet,
	redirect,
	useMatchRoute,
} from "@tanstack/react-router";
import SelectProperty from "#/components/shared/select-property";
import { AppSidebar } from "#/components/sidebar/app-sidebar";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "#/components/ui/breadcrumb";
import { Separator } from "#/components/ui/separator";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "#/components/ui/sidebar";
import { propertiesQueryOptions } from "#/data/querries";
import { useCurrentProperty } from "#/hooks/use-current-property";
import { getSession } from "#/lib/auth.functions";

export const Route = createFileRoute("/dashboard")({
	beforeLoad: async ({ location }) => {
		const session = await getSession();
		if (!session) {
			throw redirect({
				to: "/login",
				search: { redirect: location.href },
			});
		}

		return { user: session.user };
	},
	loader: async ({ context }) => {
		await context.queryClient.ensureQueryData(propertiesQueryOptions);
	},
	component: RouteComponent,
});

function RouteComponent() {
	const property = useCurrentProperty();
	const matchRoute = useMatchRoute();
	// The dashboard itself is about every property, so there is none to choose
	const isDashboard = Boolean(matchRoute({ to: "/dashboard" }));

	return (
		<SidebarProvider>
			<AppSidebar propertyId={property?.id} />
			{/* min-w-0 lets wide tables scroll instead of stretching the page */}
			<SidebarInset className="min-w-0">
				<header className="flex h-16 shrink-0 items-center justify-between gap-2 px-4">
					<div className="flex items-center gap-2">
						<SidebarTrigger className="-ml-1" />
						<Separator
							orientation="vertical"
							className="mr-2 data-[orientation=vertical]:h-4"
						/>
						{/* <Breadcrumb>
							<BreadcrumbList>
								<BreadcrumbItem className="hidden md:block">
									<BreadcrumbLink href="#">
										Build Your Application
									</BreadcrumbLink>
								</BreadcrumbItem>
								<BreadcrumbSeparator className="hidden md:block" />
								<BreadcrumbItem>
									<BreadcrumbPage>Data Fetching</BreadcrumbPage>
								</BreadcrumbItem>
							</BreadcrumbList>
						</Breadcrumb> */}
					</div>
					{property && !isDashboard ? (
						<SelectProperty value={property.id} />
					) : null}
				</header>

				<div className="">
					<Outlet />
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
}
