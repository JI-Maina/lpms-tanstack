import { Field, FieldError, FieldLabel } from "#/components/ui/field";
import { Textarea } from "#/components/ui/textarea";
import type { FieldApi } from "./types";

export function TextareaField({
	field,
	label,
	placeholder,
}: {
	field: FieldApi;
	label: string;
	placeholder?: string;
}) {
	const isInvalid = !field.state.meta.isValid;

	return (
		<Field data-invalid={isInvalid}>
			<FieldLabel htmlFor={field.name}>{label}</FieldLabel>
			<Textarea
				id={field.name}
				name={field.name}
				value={field.state.value}
				onBlur={field.handleBlur}
				onChange={(event) => field.handleChange(event.target.value as never)}
				aria-invalid={isInvalid}
				placeholder={placeholder}
			/>
			<FieldError errors={field.state.meta.errors} />
		</Field>
	);
}
