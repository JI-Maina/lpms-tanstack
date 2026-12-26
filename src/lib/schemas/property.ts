import { z } from "zod";

export const propertyTypes = [
  "apartment",
  "house",
  "commercial",
  "mixed",
] as const;

export const createPropertySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Property name is required")
    .max(250, "Property name must be 250 characters or fewer"),
  lrl: z
    .string()
    .trim()
    .min(1, "Land reference is required")
    .max(250, "Land reference must be 250 characters or fewer"),
  type: z.enum(propertyTypes),
  floors: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || (/^\d+$/.test(value) && Number(value) >= 0),
      "Enter a whole number of floors",
    ),
  waterRatePerUnit: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^\d+(\.\d{1,2})?$/.test(value),
      "Enter an amount with up to 2 decimals",
    ),
});

export type PropertyInput = z.infer<typeof createPropertySchema>;
