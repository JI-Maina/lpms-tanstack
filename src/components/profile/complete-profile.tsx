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
	const [isOwner, setIsOwner] = useState(false);

	// Loads the user again, which shows the dashboard once nothing is missing
	async function reloadUser() {
		await queryClient.invalidateQueries({
			queryKey: currentUserQueryOptions.queryKey,
		});
		await router.invalidate();
	}

	const form = useForm({
		defaultValues: { phoneNumber: user.phoneNumber ?? "" },
		validators: { onSubmit: profileSchema.pick({ phoneNumber: true }) },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				await completeProfile({ data: { ...value, isOwner } });
				await reloadUser();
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

	// No role means nobody added this email, so a tenant or caretaker needs their
	// landlord to fix it, and only an owner should go on to the form
	if (!user.role && !isOwner) {
		return (
			<main className="flex min-h-screen items-center justify-center p-6">
				<div className="grid w-full max-w-sm gap-5">
					<div className="space-y-1">
						<h1 className="text-2xl font-semibold">
							Your email isn't linked yet
						</h1>
						<p className="text-sm text-muted-foreground">
							Signed in as {user.name}
						</p>
					</div>

					<div className="space-y-2 rounded-lg border p-3 text-sm">
						<p className="font-medium">Are you a tenant or caretaker?</p>
						<p className="text-muted-foreground">
							Ask your landlord to check that the email they saved for you is
							exactly:
						</p>
						<p className="font-medium break-all">{user.email}</p>
					</div>

					<div className="grid gap-2">
						<Button type="button" onClick={reloadUser}>
							Check again
						</Button>
						<Button
							type="button"
							variant="outline"
							onClick={() => setIsOwner(true)}
						>
							I own or manage properties
						</Button>
						<Button type="button" variant="ghost" onClick={signOut}>
							Log out
						</Button>
					</div>
				</div>
			</main>
		);
	}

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

				<p className="text-sm">
					<span className="text-muted-foreground">Role: </span>
					{roleLabels[(user.role ?? "owner") as UserRole]}
				</p>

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
							{!user.role && (
								<Button
									type="button"
									variant="outline"
									disabled={isSubmitting}
									onClick={() => setIsOwner(false)}
								>
									Back
								</Button>
							)}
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
