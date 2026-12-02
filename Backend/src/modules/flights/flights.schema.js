import { z } from "zod";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const IATA_REGEX = /^[A-Z]{3}$/;

function isValidDateString(value) {
  if (!DATE_REGEX.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export const searchFlightsQuerySchema = z
  .object({
    origin: z
      .string()
      .trim()
      .toUpperCase()
      .regex(IATA_REGEX, "origin must be a 3-letter IATA code"),
    destination: z
      .string()
      .trim()
      .toUpperCase()
      .regex(IATA_REGEX, "destination must be a 3-letter IATA code"),
    departureDate: z
      .string()
      .refine(isValidDateString, "departureDate must be YYYY-MM-DD"),
    returnDate: z
      .string()
      .refine(isValidDateString, "returnDate must be YYYY-MM-DD")
      .optional(),
    tripType: z.enum(["ONE_WAY", "ROUND_TRIP"]).optional(),
    passengers: z.coerce.number().int().min(1).max(9).default(1),
    cabinClass: z
      .enum(["economy", "premium_economy", "business", "first"])
      .default("economy"),
  })
  .refine((data) => data.origin !== data.destination, {
    message: "origin and destination must be different",
    path: ["destination"],
  })
  .refine(
    (data) => !data.returnDate || data.returnDate >= data.departureDate,
    {
      message: "returnDate must be on or after departureDate",
      path: ["returnDate"],
    },
  )
  .refine(
    (data) => data.tripType !== "ROUND_TRIP" || Boolean(data.returnDate),
    {
      message: "returnDate is required for ROUND_TRIP",
      path: ["returnDate"],
    },
  );
