import { describe, expect, it } from "vitest";
import { lagosToday } from "@/lib/booking";
import { BookingSchema } from "@/lib/booking-schema";

/** First message per field, which is what React Hook Form shows. */
function firstErrors(input: Record<string, unknown>) {
  const result = BookingSchema.safeParse(input);
  if (result.success) return {};
  const out: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0]);
    out[key] ??= issue.message;
  }
  return out;
}

const valid = {
  full_name: "  Ada   Okafor ",
  phone: " 0803 123 4567 ",
  estate: "abike-garden",
  preferred_date: lagosToday(),
  website: "",
};

describe("form checks in the browser", () => {
  it("accepts a valid request and trims the name and phone", () => {
    const result = BookingSchema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.data?.full_name).toBe("Ada   Okafor");
    expect(result.data?.phone).toBe("0803 123 4567");
  });

  it("accepts an empty estate for 'Show me both'", () => {
    expect(BookingSchema.safeParse({ ...valid, estate: "" }).success).toBe(true);
  });

  it("shows the expected first message for each empty field", () => {
    expect(
      firstErrors({ full_name: "  ", phone: "", estate: "", preferred_date: "" }),
    ).toEqual({
      full_name: "Enter your full name",
      phone: "Enter your phone number",
      preferred_date: "Choose a day",
    });
  });

  it("rejects a malformed phone, a long name and a past day", () => {
    expect(
      firstErrors({
        ...valid,
        full_name: "a".repeat(101),
        phone: "call me",
        preferred_date: "2020-01-01",
      }),
    ).toEqual({
      full_name: "Use 100 characters or fewer",
      phone: "Enter a valid phone number",
      preferred_date: "Choose today or a later day",
    });
  });
});
