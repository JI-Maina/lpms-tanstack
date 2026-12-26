import { Link } from "@tanstack/react-router";
import {
	BotIcon,
	FrameIcon,
	LifeBuoyIcon,
	MapIcon,
	PersonIcon,
	PieChartIcon,
	SendIcon,
	Settings2Icon,
	TerminalSquareIcon,
	UsersIcon,
} from "lucide-react";
import type * as React from "react";

import ThemeSwitcher from "#/components/shared/theme-switcher";
import { NavMain } from "#/components/sidebar/nav-main";
import { NavSecondary } from "#/components/sidebar/nav-secondary";
import { NavUser } from "#/components/sidebar/nav-user";
import { useSession } from "#/lib/auth-client";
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
			icon: <TerminalSquareIcon />,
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
		{
			title: "Tenants",
			url: "/dashboard/tenants",
			icon: <UsersIcon />,
			items: [],
		},
		{
			title: "Caretakers",
			url: "/dashboard/caretakers",
			icon: <PersonIcon />,
			items: [],
		},
		{
			title: "Settings",
			url: "#",
			icon: <Settings2Icon />,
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

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
	const { data: session } = useSession();
	const user = session?.user;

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
				<NavMain items={data.navMain} />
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
