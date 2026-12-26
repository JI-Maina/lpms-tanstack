import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "#/lib/utils";
import { Button } from "../ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

const colors = {
	blue: "text-blue-600 hover:bg-blue-500/10 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300",
	green:
		"text-green-600 hover:bg-green-500/10 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300",
	amber:
		"text-amber-600 hover:bg-amber-500/10 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300",
	red: "text-destructive hover:bg-destructive/10 hover:text-destructive",
};

type ActionButtonProps = Omit<
	ComponentProps<typeof Button>,
	"asChild" | "children" | "color"
> & {
	icon: LucideIcon;
	// Also read out by screen readers when there is no text
	tooltip: string;
	text?: string;
	color?: keyof typeof colors;
};

// The remaining props go to the button, so this works inside <DialogTrigger asChild>
export default function ActionButton({
	icon: Icon,
	tooltip,
	text,
	color,
	className,
	...props
}: ActionButtonProps) {
	return (
		<Tooltip>
			<TooltipTrigger
				asChild
				onFocus={(event) => {
					// Closing a dialog moves focus back here, which would reopen the tooltip
					if (!event.relatedTarget) event.preventDefault();
				}}
			>
				<Button
					type="button"
					variant="ghost"
					size={text ? "default" : "icon"}
					aria-label={text ? undefined : tooltip}
					className={cn(color && colors[color], className)}
					{...props}
				>
					<Icon />
					{text}
				</Button>
			</TooltipTrigger>
			<TooltipContent>{tooltip}</TooltipContent>
		</Tooltip>
	);
}
