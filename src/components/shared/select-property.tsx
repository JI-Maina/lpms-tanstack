import { useSuspenseQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "@tanstack/react-router";
import { propertiesQueryOptions } from "#/data/querries";
import { useCanSwitchProperty } from "#/hooks/use-can-switch-property";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

// Switches the dashboard to another property
const SelectProperty = ({ value }: { value: string }) => {
	const { data: properties } = useSuspenseQuery(propertiesQueryOptions);
	const { propertyId } = useParams({ strict: false });
	const pathname = useLocation({ select: (location) => location.pathname });
	const navigate = useNavigate();

	if (!useCanSwitchProperty()) return null;

	function handleChange(newId: string) {
		// Stay on the same page, but for the new property
		navigate({
			to: propertyId
				? pathname.replace(propertyId, newId)
				: `/dashboard/${newId}`,
		});
	}

	return (
		<Select value={value} onValueChange={handleChange}>
			<SelectTrigger
				aria-label="Property"
				className="w-48 bg-background sm:w-56"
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
};

export default SelectProperty;
