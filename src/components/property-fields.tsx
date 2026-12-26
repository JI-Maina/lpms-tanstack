import { propertyTypes } from "#/data/properties";
import { Field, FieldError, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";

type FieldApi = {
	name: string;
	state: {
		value: string | number;
		meta: { isValid: boolean; errors: Array<{ message?: string } | undefined> };
	};
	handleBlur: () => void;
	handleChange: (value: never) => void;
};

export function PropertyTextField({
	field,
	label,
	placeholder,
	type = "text",
}: {
	field: FieldApi;
	label: string;
	placeholder?: string;
	type?: string;
}) {
	const isInvalid = !field.state.meta.isValid;

	return (
		<Field data-invalid={isInvalid}>
			<FieldLabel htmlFor={field.name}>{label}</FieldLabel>
			<Input
				id={field.name}
				name={field.name}
				type={type}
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

export function PropertyTypeField({ field }: { field: FieldApi }) {
	const isInvalid = !field.state.meta.isValid;

	return (
		<Field data-invalid={isInvalid}>
			<FieldLabel htmlFor={field.name}>Type</FieldLabel>
			<select
				id={field.name}
				name={field.name}
				value={field.state.value}
				onBlur={field.handleBlur}
				onChange={(event) => field.handleChange(event.target.value as never)}
				aria-invalid={isInvalid}
				className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				{propertyTypes.map((type) => (
					<option key={type} value={type}>
						{type[0].toUpperCase() + type.slice(1)}
					</option>
				))}
			</select>
			<FieldError errors={field.state.meta.errors} />
		</Field>
	);
}
