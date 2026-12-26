import { z } from "zod";

export const maintenanceTypes = [
	"plumbing",
	"electrical",
	"painting",
	"carpentry",
	"cleaning",
	"pest_control",
	"appliance",
	"other",
] as const;

export const maintenanceStatuses = ["pending", "in_progress", "done"] as const;

export type MaintenanceType = (typeof maintenanceTypes)[number];
export type MaintenanceStatus = (typeof maintenanceStatuses)[number];

export const maintenanceTypeLabels: Record<MaintenanceType, string> = {
	plumbing: "Plumbing",
	electrical: "Electrical",
	painting: "Painting",
	carpentry: "Carpentry",
	cleaning: "Cleaning",
	pest_control: "Pest control",
	appliance: "Appliance",
	other: "Other",
};

export const maintenanceStatusLabels: Record<MaintenanceStatus, string> = {
	pending: "Pending",
	in_progress: "In progress",
	done: "Done",
};

const maintenanceFields = z.object({
	propertyId: z.string().min(1, "Choose a property"),
	// Empty means the whole property
	unitId: z.string(),
	type: z.enum(maintenanceTypes),
	description: z
		.string()
		.trim()
		.min(1, "Describe the work")
		.max(1000, "Description must be 1000 characters or fewer"),
	date: z.iso.date("Enter a valid date"),
	status: z.enum(maintenanceStatuses),
	fee: z
		.string()
		.trim()
		.refine(
			(value) => value === "" || /^\d{1,8}(\.\d{1,2})?$/.test(value),
			"Enter an amount with up to 2 decimals",
		),
});

function hasFeeWhenDone(value: { status: MaintenanceStatus; fee: string }) {
	return value.status !== "done" || value.fee !== "";
}

const feeWhenDoneError = {
	path: ["fee"],
	message: "Enter the cost, or 0 if it was free",
};

export const maintenanceFormSchema = maintenanceFields.refine(
	hasFeeWhenDone,
	feeWhenDoneError,
);

export const updateMaintenanceSchema = maintenanceFields
	.extend({ id: z.string().min(1) })
	.refine(hasFeeWhenDone, feeWhenDoneError);

export type MaintenanceInput = z.infer<typeof maintenanceFormSchema>;
