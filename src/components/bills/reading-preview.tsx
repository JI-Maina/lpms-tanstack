import { formatDate, formatMoney } from "#/lib/format";
import { getWaterAmount, getWaterUsage } from "#/lib/water";

type ReadingPreviewProps = {
	reading: string;
	previous: { reading: string; date: string } | null;
	tenantName: string | null;
	waterRate: string | null;
};

function getMessage({
	reading,
	previous,
	tenantName,
	waterRate,
}: ReadingPreviewProps) {
	if (!previous) {
		return "This is the unit's first reading. It's the starting point, so nothing is billed.";
	}

	const usage = getWaterUsage(previous.reading, reading);

	if (reading === "" || Number.isNaN(usage)) {
		return "Enter the reading to see the bill.";
	}

	if (usage < 0) {
		return "This is lower than the last reading. If the meter was replaced, tick the box below and enter the old meter's last number here.";
	}

	if (!tenantName) return "The unit is vacant, so nothing is billed.";
	if (!waterRate) return "Set the property's water rate first.";
	if (usage === 0) return "No water used, so nothing is billed.";

	return `${usage} units × ${formatMoney(Number(waterRate))} = ${formatMoney(getWaterAmount(usage, waterRate))}, billed to ${tenantName}`;
}

// Explains what saving a reading will charge, before it is saved
export default function ReadingPreview(props: ReadingPreviewProps) {
	const { previous } = props;

	return (
		<div className="rounded-lg border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
			{previous && (
				<p>
					Last reading: {Number(previous.reading)} on{" "}
					{formatDate(previous.date)}
				</p>
			)}
			<p>{getMessage(props)}</p>
		</div>
	);
}
