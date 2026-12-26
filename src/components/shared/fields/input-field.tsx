import { Field, FieldError, FieldLabel } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import type { FieldApi } from "./types";

export function InputField({
	field,
	label,
	placeholder,
	type = "text",
	disabled,
}: {
	field: FieldApi;
	label: string;
	placeholder?: string;
	type?: string;
	disabled?: boolean;
}) {
	const isInvalid = !field.state.meta.isValid;

	return (
		<Field data-invalid={isInvalid}>
			<FieldLabel htmlFor={field.name}>{label}</FieldLabel>
			<Input
				id={field.name}
				name={field.name}
				type={type}
				disabled={disabled}
				value={field.state.value}
				onBlur={field.handleBlur}
				onChange={(event) => field.handleChange(event.target.value as never)}
				aria-invalid={isInvalid}
				placeholder={placeholder}
				autoComplete="off"
			/>
			<FieldError errors={field.state.meta.errors} />
		</Field>
	);
}
