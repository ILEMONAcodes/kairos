import { parsePhoneNumberWithError } from "libphonenumber-js/max";

/**
 * Parses with Nigeria as the default region and accepts any valid
 * international number. Returns E.164, or null if the number is not valid.
 */
export function toE164(raw: string): string | null {
  try {
    const number = parsePhoneNumberWithError(raw, "NG");
    return number.isValid() ? number.number : null;
  } catch {
    return null;
  }
}
