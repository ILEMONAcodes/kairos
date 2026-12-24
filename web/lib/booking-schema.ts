/*
 * The form's checks. BookingForm loads this module only when someone starts
 * using the form, so Zod is not part of the page's first load. It uses Zod
 * Mini, the same checks in less code. The server keeps full Zod
 * (lib/server/bookings.ts), repeats every check and has the final word.
 */
import {
  maxLength,
  minLength,
  object,
  optional,
  refine,
  regex,
  string,
  trim,
  type input,
} from "zod/mini";
import { lagosToday } from "./booking";

export const BookingSchema = object({
  full_name: string()
    .check(
      trim(),
      minLength(2, "Enter your full name"),
      maxLength(100, "Use 100 characters or fewer"),
    ),
  phone: string()
    .check(
      trim(),
      minLength(1, "Enter your phone number"),
      regex(/^\+?[\d\s().-]{7,24}$/, "Enter a valid phone number"),
    ),
  /** An estate slug, or an empty string for "Show me both". */
  estate: string().check(maxLength(80)),
  preferred_date: string()
    .check(
      regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a day"),
      refine((d) => d >= lagosToday(), "Choose today or a later day"),
    ),
  /** Honeypot. People never see or fill it. */
  website: optional(string().check(maxLength(200))),
});

export type BookingSchemaInput = input<typeof BookingSchema>;
