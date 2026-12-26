import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/")({
	loader: async () => {},
	component: Dashboard,
});

function Dashboard() {
	return <div className="">dashboard here</div>;
}
