// Nothing for records from before this was kept
export default function RecordedBy({ name }: { name: string | null }) {
	if (!name) return null;

	return <p className="text-xs text-muted-foreground">Recorded by {name}</p>;
}
