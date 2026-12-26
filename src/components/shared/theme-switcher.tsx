import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { type Theme, useTheme } from "#/lib/theme";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "../ui/sidebar";

const options = [
	{ value: "light", label: "Light", icon: SunIcon },
	{ value: "dark", label: "Dark", icon: MoonIcon },
	{ value: "system", label: "System", icon: MonitorIcon },
] as const;

// A sidebar row, so it has to be rendered inside the sidebar
export default function ThemeSwitcher() {
	const { theme, setTheme } = useTheme();
	const { isMobile } = useSidebar();
	const current = options.find((option) => option.value === theme);

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<SidebarMenuButton size="sm">
							<SunIcon className="dark:hidden" />
							<MoonIcon className="hidden dark:block" />
							<span>Theme</span>
							<span className="ml-auto opacity-70">{current?.label}</span>
						</SidebarMenuButton>
					</DropdownMenuTrigger>
					<DropdownMenuContent
						side={isMobile ? "top" : "right"}
						align="end"
						className="min-w-36"
					>
						<DropdownMenuRadioGroup
							value={theme}
							onValueChange={(value) => setTheme(value as Theme)}
						>
							{options.map(({ value, label, icon: Icon }) => (
								<DropdownMenuRadioItem key={value} value={value}>
									<Icon />
									{label}
								</DropdownMenuRadioItem>
							))}
						</DropdownMenuRadioGroup>
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
