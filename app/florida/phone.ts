import { formatPhone } from "../../lib/format"

/**
 * Phone as the player types: "(416) 555-0142", the checkout's format.
 * Canadian and US area codes never start with 1, so a leading 1 is the
 * country code ("+1 416…", autofill) and is dropped as it's typed.
 */
export function formatTripPhone(value: string): string {
  return formatPhone(value.replace(/\D/g, "").replace(/^1/, ""))
}

export const PHONE_PLACEHOLDER = "(416) 555-0142"
export const PHONE_PATTERN = "\\(\\d{3}\\) \\d{3}-\\d{4}"
