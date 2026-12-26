import { SearchIcon, XIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { cn } from "#/lib/utils";

type SearchProps = {
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	className?: string;
};

export default function Search({
	value,
	onChange,
	placeholder = "Search",
	className,
}: SearchProps) {
	return (
		<div className={cn("relative w-full sm:w-72", className)}>
			<SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
			<Input
				type="search"
				value={value}
				onChange={(event) => onChange(event.target.value)}
				placeholder={placeholder}
				aria-label={placeholder}
				className="h-9 bg-card pr-8 pl-8 [&::-webkit-search-cancel-button]:hidden"
			/>
			{value ? (
				<Button
					type="button"
					variant="ghost"
					size="icon-xs"
					aria-label="Clear search"
					className="absolute top-1/2 right-1.5 -translate-y-1/2"
					onClick={() => onChange("")}
				>
					<XIcon />
				</Button>
			) : null}
		</div>
	);
}
