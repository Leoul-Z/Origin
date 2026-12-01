import { z } from "zod";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateString(value) {
  if (!DATE_REGEX.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export const hotelIdParamSchema = z.object({
  id: z.string().trim().min(1, "Hotel ID is required"),
});

export const listHotelsQuerySchema = z.object({
  q: z.string().trim().optional(),
  location: z.string().trim().optional(),
});

export const availabilityQuerySchema = z
  .object({
    checkIn: z.string().refine(isValidDateString, "checkIn must be YYYY-MM-DD"),
    checkOut: z.string().refine(isValidDateString, "checkOut must be YYYY-MM-DD"),
    type: z.enum(["SINGLE", "DOUBLE", "SUITE"]).optional(),
    guests: z.coerce.number().int().min(1).max(10).optional(),
  })
  .refine((data) => data.checkOut > data.checkIn, {
    message: "checkOut must be after checkIn",
    path: ["checkOut"],
  });
