import { z } from "zod";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateString(value) {
  if (!DATE_REGEX.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export const portalReservationsQuerySchema = z.object({
  date: z
    .string()
    .refine(isValidDateString, "date must be YYYY-MM-DD")
    .optional(),
  status: z
    .enum(["PENDING", "CONFIRMED", "CANCELLED", "FAILED", "EXPIRED"])
    .optional(),
});
