import { z } from "zod";

const readingPattern = /^\d{1,7}(\.\d{1,3})?$/;

export const createMeterReadingSchema = z.object({
	unitId: z.string().min(1, "Choose a unit"),
	readingDate: z.iso.date("Enter a valid date"),
	reading: z
		.string()
		.trim()
		.regex(readingPattern, "Enter a reading with up to 3 decimals"),
	// Empty unless the meter was replaced that day
	newMeterStart: z
		.string()
		.trim()
		.refine(
			(value) => value === "" || readingPattern.test(value),
			"Enter a reading with up to 3 decimals",
		),
});

// A reading stays with its unit
export const updateMeterReadingSchema = createMeterReadingSchema
	.omit({ unitId: true })
	.extend({ id: z.string().min(1) });

// What the form also asks for: the property only narrows down the units
export const meterReadingFormSchema = createMeterReadingSchema
	.extend({
		propertyId: z.string().min(1, "Choose a property"),
		isNewMeter: z.boolean(),
	})
	.refine((value) => !value.isNewMeter || value.newMeterStart !== "", {
		path: ["newMeterStart"],
		message: "Enter the number the new meter starts from",
	});

export type MeterReadingInput = z.infer<typeof meterReadingFormSchema>;
