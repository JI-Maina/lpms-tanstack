import { z } from "zod";

export const assignTenantSchema = z.object({
	unitId: z.string().min(1),
	tenantId: z.string().min(1),
});

export const removeTenantSchema = assignTenantSchema;

// The fields shared by the create and edit forms
export const tenantFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Tenant name is required")
		.max(120, "Tenant name must be 120 characters or fewer"),
	email: z.string().trim().toLowerCase().email("Enter a valid email"),
	phoneNumber: z
		.string()
		.trim()
		.min(10, "Enter a valid phone number")
		.max(20, "Phone number must be 20 characters or fewer"),
	idNumber: z
		.string()
		.trim()
		.max(20, "ID number must be 20 characters or fewer"),
	nokFirstName: z
		.string()
		.trim()
		.min(1, "Next of kin first name is required")
		.max(120, "First name must be 120 characters or fewer"),
	nokLastName: z
		.string()
		.trim()
		.min(1, "Next of kin last name is required")
		.max(120, "Last name must be 120 characters or fewer"),
	nokPhoneNo: z
		.string()
		.trim()
		.min(10, "Enter a valid phone number")
		.max(20, "Phone number must be 20 characters or fewer"),
});

// Without a unit, the tenant is created but not placed anywhere yet
export const createTenantSchema = tenantFormSchema.extend({
	// Decides whose tenant they are: the owner of this property
	propertyId: z.string().min(1),
	unitId: z.string().min(1).optional(),
});

export const updateTenantSchema = tenantFormSchema.extend({
	id: z.string().min(1),
});
