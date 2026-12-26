import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { InputField } from "#/components/shared/fields/input-field";
import { completeProfile } from "#/data/profile";
import { currentUserQueryOptions } from "#/data/querries";
import { useSignOut } from "#/hooks/use-sign-out";
import { getErrorMessage } from "#/lib/errors";
import { roleLabels, type UserRole } from "#/lib/roles";
import { profileSchema } from "#/lib/schemas/profile";
import { Button } from "../ui/button";
import { FieldError } from "../ui/field";

// Shown instead of the dashboard until the user has a role and a phone number
export default function CompleteProfile({
	user,
}: {
	user: {
		name: string;
		email: string;
		role?: string | null;
		phoneNumber?: string | null;
	};
}) {
	const router = useRouter();
	const queryClient = useQueryClient();
	const signOut = useSignOut();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: {
			phoneNumber: user.phoneNumber ?? "",
			isOwner: false,
		},
		validators: { onSubmit: profileSchema },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				await completeProfile({ data: value });
				// Loads the user again, which then shows the dashboard
				await queryClient.invalidateQueries({
					queryKey: currentUserQueryOptions.queryKey,
				});
				await router.invalidate();
			} catch (error) {
				console.error(error);
				setSubmitError(
					getErrorMessage(
						error,
						"Could not save your profile. Please try again.",
					),
				);
			}
		},
	});

	return (
		<main className="flex min-h-screen items-center justify-center p-6">
			<form
				noValidate
				className="grid w-full max-w-sm gap-5"
				onSubmit={(event) => {
					event.preventDefault();
					form.handleSubmit();
				}}
			>
				<div className="space-y-1">
					<h1 className="text-2xl font-semibold">Complete your profile</h1>
					<p className="text-sm text-muted-foreground">
						Signed in as {user.name} ({user.email})
					</p>
				</div>

				{user.role ? (
					<p className="text-sm">
						<span className="text-muted-foreground">Role: </span>
						{roleLabels[user.role as UserRole]}
					</p>
				) : (
					<form.Field
						name="isOwner"
						validators={{
							onSubmit: ({ value }) =>
								value ? undefined : { message: "Confirm this to continue" },
						}}
					>
						{(field) => (
							<div className="grid gap-2">
								<label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm font-medium has-checked:border-primary has-checked:bg-primary/5">
									<input
										type="checkbox"
										name={field.name}
										className="size-4 accent-primary"
										checked={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) =>
											field.handleChange(event.target.checked)
										}
									/>
									I own or manage properties
								</label>
								<FieldError errors={field.state.meta.errors} />
								<p className="text-xs text-muted-foreground">
									Are you a tenant or caretaker? Don't continue here. Ask your
									landlord to add you with {user.email}, then reload this page.
								</p>
							</div>
						)}
					</form.Field>
				)}

				<form.Field name="phoneNumber">
					{(field) => (
						<InputField
							field={field}
							label="Phone number"
							type="tel"
							placeholder="0700000000"
						/>
					)}
				</form.Field>

				{submitError && <FieldError>{submitError}</FieldError>}

				<form.Subscribe selector={(state) => state.isSubmitting}>
					{(isSubmitting) => (
						<div className="grid gap-2">
							<Button type="submit" disabled={isSubmitting}>
								{isSubmitting ? "Saving..." : "Continue"}
							</Button>
							<Button
								type="button"
								variant="ghost"
								disabled={isSubmitting}
								onClick={signOut}
							>
								Log out
							</Button>
						</div>
					)}
				</form.Subscribe>
			</form>
		</main>
	);
}
