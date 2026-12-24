import type { BookingSchemaInput } from "./booking-schema";

/** Today's date in Lagos as YYYY-MM-DD, which is what the API checks against. */
export function lagosToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export type BookingInput = BookingSchemaInput;
export type BookingField = keyof BookingInput;

/** The one error shape used by the API and the Route Handler. */
export type ApiError = {
  error: {
    code: string;
    message: string;
    fields?: Partial<Record<string, string>>;
  };
};

export function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof (value as ApiError).error?.message === "string"
  );
}
