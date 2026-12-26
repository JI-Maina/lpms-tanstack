import { Link } from "@tanstack/react-router";
import { useUserRole } from "#/hooks/use-can-manage";

// A property's name in a table. Tenants can't open its page, so theirs is text
export default function PropertyLink({
	property,
}: {
	property: { id: string; name: string };
}) {
	if (useUserRole() === "tenant") {
		return <p className="text-xs text-muted-foreground">{property.name}</p>;
	}

	return (
		<Link
			to="/dashboard/$propertyId"
			params={{ propertyId: property.id }}
			className="text-xs text-muted-foreground underline-offset-4 hover:underline"
		>
			{property.name}
		</Link>
	);
}
