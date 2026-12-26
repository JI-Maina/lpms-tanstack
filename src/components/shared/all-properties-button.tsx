import { Link } from "@tanstack/react-router";
import { Building2Icon, LayersIcon } from "lucide-react";
import { useCanSwitchProperty } from "#/hooks/use-can-switch-property";
import { usePropertyScope } from "#/hooks/use-property-scope";
import { Button } from "../ui/button";

// Switches a property's page between that property and all of them
export default function AllPropertiesButton() {
	const { all } = usePropertyScope();

	if (!useCanSwitchProperty()) return null;

	return (
		<Button asChild variant="outline" className="bg-card">
			<Link to="." search={{ all: all ? undefined : true }}>
				{all ? <Building2Icon /> : <LayersIcon />}
				{all ? "This property only" : "All properties"}
			</Link>
		</Button>
	);
}
