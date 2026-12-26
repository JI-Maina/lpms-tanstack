import { z } from "zod";

export const profileSchema = z.object({
	phoneNumber: z
		.string()
		.trim()
		.min(10, "Enter a valid phone number")
		.max(20, "Phone number must be 20 characters or fewer"),
	// Only used by someone without a role
	isOwner: z.boolean(),
});
