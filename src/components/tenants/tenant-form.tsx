import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { InputField } from "#/components/shared/fields/input-field";
import { createTenant, updateTenant } from "#/data/tenants";
import { tenantFormSchema } from "#/lib/schemas/tenant";
import { Button } from "../ui/button";
import {
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { FieldError } from "../ui/field";

export type EditableTenant = {
	id: string;
	name: string;
	email: string;
	phoneNumber: string | null;
	idNumber: string | null;
	nokFirstName: string;
	nokLastName: string;
	nokPhoneNo: string;
};

// Rendered inside a dialog. With a tenant it edits them, otherwise it creates one.
// With a unit, the new tenant is also added to that unit.
export default function TenantForm({
	tenant,
	unit,
	propertyId,
	onCancel,
	onSaved,
}: {
	tenant?: EditableTenant;
	unit?: { id: string; name: string };
	// Needed to create a tenant, who belongs to this property's owner
	propertyId?: string;
	onCancel: () => void;
	onSaved: () => void;
}) {
	const queryClient = useQueryClient();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: {
			name: tenant?.name ?? "",
			email: tenant?.email ?? "",
			phoneNumber: tenant?.phoneNumber ?? "",
			idNumber: tenant?.idNumber ?? "",
			nokFirstName: tenant?.nokFirstName ?? "",
			nokLastName: tenant?.nokLastName ?? "",
			nokPhoneNo: tenant?.nokPhoneNo ?? "",
		},
		validators: { onSubmit: tenantFormSchema },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				if (tenant) {
					await updateTenant({ data: { id: tenant.id, ...value } });
				} else if (propertyId) {
					await createTenant({
						data: { propertyId, unitId: unit?.id, ...value },
					});
				}

				await Promise.all([
					queryClient.invalidateQueries({ queryKey: ["tenants"] }),
					queryClient.invalidateQueries({ queryKey: ["payments"] }),
					queryClient.invalidateQueries({ queryKey: ["bills"] }),
					queryClient.invalidateQueries({ queryKey: ["invoices"] }),
					queryClient.invalidateQueries({ queryKey: ["balances"] }),
					// All of them, because a tenant can have units on several properties
					propertyId &&
						queryClient.invalidateQueries({ queryKey: ["properties"] }),
				]);
			} catch (error) {
				console.error(error);
				setSubmitError(
					error instanceof Error
						? error.message
						: "Could not save the tenant. Please try again.",
				);
				return;
			}

			onSaved();
		},
	});

	let title = "Create Tenant";
	let description = "You can add them to a unit later from the property page.";
	let submitLabel = "Create Tenant";

	if (tenant) {
		title = "Edit Tenant";
		description = "Update this tenant's details.";
		submitLabel = "Save Changes";
	} else if (unit) {
		description = `The new tenant will be added to unit ${unit.name}.`;
		submitLabel = "Create & Add to Unit";
	}

	return (
		<form
			noValidate
			className="grid gap-4"
			onSubmit={(event) => {
				event.preventDefault();
				form.handleSubmit();
			}}
		>
			<DialogHeader>
				<DialogTitle>{title}</DialogTitle>
				<DialogDescription>{description}</DialogDescription>
			</DialogHeader>

			<form.Field name="name">
				{(field) => (
					<InputField
						field={field}
						label="Full name"
						placeholder="e.g. Jane Wanjiku"
					/>
				)}
			</form.Field>
			<div className="grid grid-cols-2 gap-3">
				<form.Field name="email">
					{(field) => (
						<InputField
							field={field}
							label="Email"
							type="email"
							placeholder="jane@example.com"
						/>
					)}
				</form.Field>
				<form.Field name="phoneNumber">
					{(field) => (
						<InputField
							field={field}
							label="Phone"
							type="tel"
							placeholder="0700000000"
						/>
					)}
				</form.Field>
			</div>
			<form.Field name="idNumber">
				{(field) => (
					<InputField field={field} label="ID number" placeholder="Optional" />
				)}
			</form.Field>

			<p className="text-sm font-medium">Next of kin</p>
			<div className="grid grid-cols-2 gap-3">
				<form.Field name="nokFirstName">
					{(field) => <InputField field={field} label="First name" />}
				</form.Field>
				<form.Field name="nokLastName">
					{(field) => <InputField field={field} label="Last name" />}
				</form.Field>
			</div>
			<form.Field name="nokPhoneNo">
				{(field) => (
					<InputField
						field={field}
						label="Phone"
						type="tel"
						placeholder="0700000000"
					/>
				)}
			</form.Field>

			{submitError && <FieldError>{submitError}</FieldError>}

			<form.Subscribe selector={(state) => state.isSubmitting}>
				{(isSubmitting) => (
					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							disabled={isSubmitting}
							onClick={onCancel}
						>
							{unit ? "Back" : "Cancel"}
						</Button>
						<Button type="submit" disabled={isSubmitting}>
							{isSubmitting ? "Saving..." : submitLabel}
						</Button>
					</DialogFooter>
				)}
			</form.Subscribe>
		</form>
	);
}
