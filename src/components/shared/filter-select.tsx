// A dropdown for filtering a list. An empty value means no filter.
export default function FilterSelect({
	value,
	onChange,
	label,
	allLabel,
	options,
}: {
	value: string;
	onChange: (value: string) => void;
	label: string;
	allLabel: string;
	options: readonly { value: string; label: string }[];
}) {
	return (
		<select
			value={value}
			onChange={(event) => onChange(event.target.value)}
			aria-label={label}
			className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-44"
		>
			<option value="">{allLabel}</option>
			{options.map((option) => (
				<option key={option.value} value={option.value}>
					{option.label}
				</option>
			))}
		</select>
	);
}
