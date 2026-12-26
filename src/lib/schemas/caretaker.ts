import { z } from "zod";

export const caretakerFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Caretaker name is required")
		.max(120, "Caretaker name must be 120 characters or fewer"),
	email: z.string().trim().toLowerCase().email("Enter a valid email"),
	phoneNumber: z
		.string()
		.trim()
		.min(10, "Enter a valid phone number")
		.max(20, "Phone number must be 20 characters or fewer"),
});

// With a property, the new caretaker is also added to it
export const createCaretakerSchema = caretakerFormSchema.extend({
	propertyId: z.string().min(1).optional(),
});

export const assignCaretakerSchema = z.object({
	propertyId: z.string().min(1),
	caretakerId: z.string().min(1),
});

export const removeCaretakerSchema = z.object({
	propertyId: z.string().min(1),
	userId: z.string().min(1),
});

export const updateCaretakerSchema = caretakerFormSchema.extend({
	id: z.string().min(1),
});
