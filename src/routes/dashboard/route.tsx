import {
	createFileRoute,
	Outlet,
	redirect,
	useMatchRoute,
} from "@tanstack/react-router";
import CompleteProfile from "#/components/profile/complete-profile";
import Loading from "#/components/shared/loading";
import NotFound from "#/components/shared/not-found";
import PageError from "#/components/shared/page-error";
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
import {
	currentUserQueryOptions,
	propertiesQueryOptions,
} from "#/data/querries";
import { useCurrentProperty } from "#/hooks/use-current-property";

export const Route = createFileRoute("/dashboard")({
	beforeLoad: async ({ context, location }) => {
		const user = await context.queryClient.query(currentUserQueryOptions);
		if (!user) {
			throw redirect({
				to: "/login",
				search: { redirect: location.href },
			});
		}

		return { user };
	},
	loader: async ({ context }) => {
		await context.queryClient.ensureQueryData(propertiesQueryOptions);
	},
	component: RouteComponent,
	// Loading and errors here are for the layout itself, before there is a
	// sidebar. The pages inside it use the router's defaults
	pendingComponent: Loading,
	errorComponent: PageError,
	notFoundComponent: NotFound,
});

function RouteComponent() {
	const { user } = Route.useRouteContext();
	const property = useCurrentProperty();
	const matchRoute = useMatchRoute();
	// The dashboard itself is about every property, so there is none to choose
	const isDashboard = Boolean(matchRoute({ to: "/dashboard" }));

	// After a first sign-in with Google, both can be missing
	if (!user.role || !user.phoneNumber) {
		return <CompleteProfile user={user} />;
	}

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
