/**
 * Breakaway Florida 2027 registration — prices, dates and the hotel estimate.
 * The API (apps/api lib/trips/florida-registration.ts) charges the same
 * registration amount; the page checks the PaymentIntent total against
 * TOTAL_TODAY_CENTS before showing the card form.
 */

export const TRIP = "florida-2027" as const

export const FEE_CENTS = 75_000
export const HST_RATE = 0.13
export const HST_CENTS = Math.round(FEE_CENTS * HST_RATE)
export const TOTAL_TODAY_CENTS = FEE_CENTS + HST_CENTS

/** Regular registration closes when the trip starts (Toronto midnight, EDT). */
export const REGISTRATION_CLOSES_AT = Date.parse("2027-03-21T04:00:00.000Z")
export const REFUND_DEADLINE = "January 27, 2027"
export const NON_REFUNDABLE_FROM = "January 28, 2027"

/** Marriott group rate, per room per night, USD. */
export const ROOM_RATE_CENTS = 39_900
export const RESORT_FEE_CENTS = 5_900
export const HOTEL_TAX_RATE = 0.13
export const NIGHTLY_TAX_CENTS = Math.round((ROOM_RATE_CENTS + RESORT_FEE_CENTS) * HOTEL_TAX_RATE)
export const NIGHTLY_TOTAL_CENTS = ROOM_RATE_CENTS + RESORT_FEE_CENTS + NIGHTLY_TAX_CENTS

export const BLOCK_CHECK_IN = "2027-03-21"
export const BLOCK_CHECK_OUT = "2027-03-26"
export const BLOCK_NIGHTS = 5
export const EARLIEST_CHECK_IN = "2027-03-14"
export const LATEST_CHECK_OUT = "2027-03-31"

export function money(cents: number): string {
  return `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = Date.parse(`${checkIn}T00:00:00Z`)
  const b = Date.parse(`${checkOut}T00:00:00Z`)
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0
  return Math.round((b - a) / 86_400_000)
}

export interface HotelEstimate {
  nights: number
  roomCents: number
  resortFeeCents: number
  taxCents: number
  totalCents: number
}

export function hotelEstimate(nights: number): HotelEstimate {
  const n = Math.max(0, nights)
  return {
    nights: n,
    roomCents: ROOM_RATE_CENTS * n,
    resortFeeCents: RESORT_FEE_CENTS * n,
    taxCents: NIGHTLY_TAX_CENTS * n,
    totalCents: NIGHTLY_TOTAL_CENTS * n,
  }
}

export const BLOCK_TOTAL_CENTS = hotelEstimate(BLOCK_NIGHTS).totalCents
export const SHARED_PER_PERSON_CENTS = Math.round(BLOCK_TOTAL_CENTS / 2)

/**
 * What the page quotes for the hotel: room + resort fee, before tax (Jason:
 * "mention taxes extra, don't put them in the quote"). $458 USD a night.
 */
export const NIGHTLY_RATE_CENTS = ROOM_RATE_CENTS + RESORT_FEE_CENTS
export const BLOCK_RATE_CENTS = NIGHTLY_RATE_CENTS * BLOCK_NIGHTS
export const SHARED_RATE_CENTS = Math.round(BLOCK_RATE_CENTS / 2)

/** "March 21" from "2027-03-21". */
export function dayLabel(day: string): string {
  const d = new Date(`${day}T12:00:00Z`)
  if (Number.isNaN(d.getTime())) return day
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })
}

/** "March 21–26, 2027" or "March 28 – April 2, 2027". */
export function stayRange(checkIn: string, checkOut: string): string {
  const a = new Date(`${checkIn}T12:00:00Z`)
  const b = new Date(`${checkOut}T12:00:00Z`)
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return ""
  if (a.getUTCMonth() === b.getUTCMonth()) return `${dayLabel(checkIn)}–${b.getUTCDate()}, 2027`
  return `${dayLabel(checkIn)} – ${dayLabel(checkOut)}, 2027`
}
