import type { Property } from "#/db/schema/properties";

import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

type SelectProps = {
	properties: Property[];
	value?: string;
	onChange: (value: string) => void;
	compact?: boolean;
};

const SelectProperty = ({
	properties,
	value,
	onChange,
	compact = false,
}: SelectProps) => {
	const select = (
		<Select
			onValueChange={onChange}
			value={value}
			defaultValue={value ? undefined : properties[0]?.id}
		>
			<SelectTrigger
				className={compact ? "w-[220px] bg-background" : "w-full bg-background"}
			>
				<SelectValue placeholder="Select a property" />
			</SelectTrigger>

			<SelectContent>
				{properties.map((property) => (
					<SelectItem key={property.id} value={property.id}>
						{property.name}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);

	if (compact) {
		return select;
	}

	return (
		<div className="flex w-full flex-col justify-center gap-2 rounded-md border bg-background/95 p-3 shadow-sm md:w-64">
			<p className="text-sm font-medium">Filter property</p>
			{select}
		</div>
	);
};

export default SelectProperty;
