import { Field, FieldError, FieldLabel } from "#/components/ui/field";
import type { FieldApi } from "./types";

export type SelectFieldOption = {
	value: string;
	label: string;
};

export function SelectField({
	field,
	label,
	options,
}: {
	field: FieldApi;
	label: string;
	options: readonly SelectFieldOption[];
}) {
	const isInvalid = !field.state.meta.isValid;

	return (
		<Field data-invalid={isInvalid}>
			<FieldLabel htmlFor={field.name}>{label}</FieldLabel>
			<select
				id={field.name}
				name={field.name}
				value={field.state.value}
				onBlur={field.handleBlur}
				onChange={(event) => field.handleChange(event.target.value as never)}
				aria-invalid={isInvalid}
				className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				{options.map((option) => (
					<option key={option.value} value={option.value}>
						{option.label}
					</option>
				))}
			</select>
			<FieldError errors={field.state.meta.errors} />
		</Field>
	);
}
