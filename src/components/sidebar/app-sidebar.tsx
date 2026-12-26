import { Link } from "@tanstack/react-router";
import {
	BotIcon,
	Building2Icon,
	FileTextIcon,
	FrameIcon,
	LayoutDashboardIcon,
	LifeBuoyIcon,
	MapIcon,
	PieChartIcon,
	ReceiptTextIcon,
	ScaleIcon,
	ScrollTextIcon,
	SendIcon,
	UserCogIcon,
	UsersIcon,
	WalletIcon,
	WrenchIcon,
} from "lucide-react";
import type * as React from "react";

import ThemeSwitcher from "#/components/shared/theme-switcher";
import { NavMain } from "#/components/sidebar/nav-main";
import { NavSecondary } from "#/components/sidebar/nav-secondary";
import { NavUser } from "#/components/sidebar/nav-user";
import { useUserRole } from "#/hooks/use-can-manage";
import { useSession } from "#/lib/auth-client";
import { canOpenPage } from "#/lib/roles";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";

const data = {
	navMain: [
		{
			title: "Dashboard",
			url: "/dashboard",
			exact: true,
			icon: <LayoutDashboardIcon />,
			isActive: true,
			items: [
				// {
				// 	title: "History",
				// 	url: "#",
				// },
				// {
				// 	title: "Starred",
				// 	url: "#",
				// },
				// {
				// 	title: "Settings",
				// 	url: "#",
				// },
			],
		},
		{
			title: "Properties",
			url: "/dashboard/properties",
			icon: <BotIcon />,
			items: [],
		},
	],
	navSecondary: [
		{
			title: "Support",
			url: "#",
			icon: <LifeBuoyIcon />,
		},
		{
			title: "Feedback",
			url: "#",
			icon: <SendIcon />,
		},
	],
	projects: [
		{
			name: "Design Engineering",
			url: "#",
			icon: <FrameIcon />,
		},
		{
			name: "Sales & Marketing",
			url: "#",
			icon: <PieChartIcon />,
		},
		{
			name: "Travel",
			url: "#",
			icon: <MapIcon />,
		},
	],
};

function getPropertyNav(propertyId: string, role?: string | null) {
	const url = `/dashboard/${propertyId}`;

	const items = [
		{ title: "Overview", url, exact: true, icon: <Building2Icon /> },
		{ title: "Tenants", url: `${url}/tenants`, icon: <UsersIcon /> },
		{ title: "Caretakers", url: `${url}/caretakers`, icon: <UserCogIcon /> },
		{ title: "Maintenance", url: `${url}/maintenance`, icon: <WrenchIcon /> },
		{ title: "Bills", url: `${url}/bills`, icon: <ReceiptTextIcon /> },
		{ title: "Invoices", url: `${url}/invoices`, icon: <ScrollTextIcon /> },
		{ title: "Payments", url: `${url}/payments`, icon: <WalletIcon /> },
		{ title: "Balances", url: `${url}/balances`, icon: <ScaleIcon /> },
		{
			title: role === "tenant" ? "Statement" : "Statements",
			url: `${url}/statements`,
			icon: <FileTextIcon />,
		},
	];

	return items.filter((item) =>
		canOpenPage(role, item.url.slice(url.length + 1)),
	);
}

export function AppSidebar({
	propertyId,
	...props
}: React.ComponentProps<typeof Sidebar> & { propertyId?: string }) {
	const { data: session } = useSession();
	const user = session?.user;
	const role = useUserRole();

	return (
		<Sidebar variant="inset" {...props}>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton size="lg" asChild>
							<Link to="/dashboard">
								<div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-accent text-[0.65rem] font-extrabold tracking-tight text-sidebar-foreground">
									LP<span className="text-sidebar-primary">MS</span>
								</div>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-medium">LPMS</span>
									<span className="truncate text-xs">
										Take your property management to the next level
									</span>
								</div>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<NavMain
					items={data.navMain.filter(
						// Tenants go straight to their own records
						({ url }) => role !== "tenant" || url === "/dashboard",
					)}
				/>
				{propertyId ? (
					<NavMain items={getPropertyNav(propertyId, role)} />
				) : null}
				{/* <NavProjects projects={data.projects} /> */}
				<NavSecondary items={data.navSecondary} className="mt-auto" />
			</SidebarContent>

			<SidebarGroup className="py-0">
				<ThemeSwitcher />
			</SidebarGroup>

			<SidebarFooter>
				{user ? (
					<NavUser
						user={{
							name: user.name,
							email: user.email,
							avatar: user.image ?? "",
						}}
					/>
				) : null}
			</SidebarFooter>
		</Sidebar>
	);
}
