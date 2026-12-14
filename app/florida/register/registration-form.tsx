"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js"
import { loadStripe, type Stripe, type StripeElements } from "@stripe/stripe-js"

import { Icon } from "@/components/Icon"
import r from "./register.module.css"
import {
  BLOCK_CHECK_IN,
  BLOCK_CHECK_OUT,
  BLOCK_NIGHTS,
  EARLIEST_CHECK_IN,
  FEE_CENTS,
  HST_CENTS,
  LATEST_CHECK_OUT,
  NIGHTLY_TAX_CENTS,
  NIGHTLY_TOTAL_CENTS,
  NON_REFUNDABLE_FROM,
  REFUND_DEADLINE,
  RESORT_FEE_CENTS,
  ROOM_RATE_CENTS,
  TOTAL_TODAY_CENTS,
  TRIP,
  hotelEstimate,
  money,
  nightsBetween,
  stayRange,
} from "./pricing"

const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ""
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : Promise.resolve(null)
const apiBase = (process.env.NEXT_PUBLIC_BREAKAWAY_API_URL ?? "https://api.breakawaypickleball.ca").replace(/\/$/, "")

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]
const CONTACT = "hello@breakawaypickleball.ca"

type Level = "intermediate" | "intermediate_advanced" | "advanced"
type RoomChoice = "own" | "shared" | "elsewhere"
type Booker = "me" | "roommate"
type Preference = "one_bed" | "two_beds" | "suite" | "no_preference"
type AgreementKey = "payment" | "cancellation" | "hotel" | "confirmation"

const LEVELS: { value: Level; name: string; rating: string }[] = [
  { value: "intermediate", name: "Intermediate", rating: "3.0–3.5" },
  { value: "intermediate_advanced", name: "Intermediate Advanced", rating: "3.75–4.25" },
  { value: "advanced", name: "Advanced", rating: "4.5+" },
]

const PREFERENCES: { value: Preference; label: string }[] = [
  { value: "one_bed", label: "One bed" },
  { value: "two_beds", label: "Two beds" },
  { value: "suite", label: "Suite upgrade" },
  { value: "no_preference", label: "No preference" },
]

const PICKLEBALL_INCLUDES = [
  "Five mornings of organized play, two hours each morning",
  "Three hours of professional coaching during the week",
  "Reserved pickleball courts",
  "Groups by level, with organized games and rotations",
  "Prizes and giveaways",
  "The Breakaway team on site all week",
]

const RESORT_FEE_INCLUDES = [
  "One hour of additional court booking time per room, per day",
  "One beach chair per guest, per day",
  "One-hour water sports rental per day for up to two people: surfboard, paddleboard, boogie board or kayak (weather permitting)",
  "Two fitness classes per day (reservation required)",
  "Two one-hour bike rentals per day",
  "One hour of beach games: giant Jenga, Connect 4, bocce and horseshoes",
  "$25 USD spa credit on services of 50 minutes or longer (not salon)",
  "Resort-wide Wi-Fi",
]

const NOT_INCLUDED = [
  "Flights and airport transfers. A taxi from Fort Lauderdale airport (FLL) is about $20–25 USD each way.",
  "Parking: valet $65 USD or self-parking $59 USD per night, plus 7% sales tax.",
  "Meals and drinks.",
  "Spa services, extra activities and personal expenses.",
  "Travel insurance (recommended).",
]

const AGREEMENTS: { key: AgreementKey; text: (openPolicy: () => void) => ReactNode }[] = [
  {
    key: "payment",
    text: () => (
      <>
        I&apos;m paying <b>$700 CAD + HST ({money(TOTAL_TODAY_CENTS)} CAD)</b>{" "}today for pickleball only. My hotel is booked
        and paid separately with Marriott.
      </>
    ),
  },
  {
    key: "cancellation",
    text: (openPolicy) => (
      <>
        I agree to the{" "}
        <a
          href="#policy"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            openPolicy()
          }}
        >
          cancellation policy
        </a>
        .
      </>
    ),
  },
  {
    key: "hotel",
    text: () => (
      <>
        My hotel reservation follows Marriott&apos;s booking and cancellation policies, and I&apos;m responsible for my
        hotel costs.
      </>
    ),
  },
  {
    key: "confirmation",
    text: () => (
      <>The trip is subject to final confirmation by Breakaway. If it doesn&apos;t go ahead, I get a full refund.</>
    ),
  },
]

interface FormState {
  level: Level | ""
  playWith: string
  room: RoomChoice | ""
  booker: Booker | ""
  roommate: string
  checkIn: string
  checkOut: string
  adults: string
  children: string
  preference: Preference | ""
  requests: string
  firstName: string
  lastName: string
  email: string
  phone: string
  city: string
  region: string
}

const INITIAL: FormState = {
  level: "",
  playWith: "",
  room: "",
  booker: "",
  roommate: "",
  checkIn: BLOCK_CHECK_IN,
  checkOut: BLOCK_CHECK_OUT,
  adults: "1",
  children: "0",
  preference: "",
  requests: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  city: "",
  region: "",
}

type ErrorKey = keyof FormState | "agreements"
type Errors = Partial<Record<ErrorKey, string>>

/** Page order, so "Continue" scrolls to the first problem. */
const FIELD_ORDER: ErrorKey[] = [
  "level",
  "room",
  "booker",
  "roommate",
  "checkOut",
  "preference",
  "firstName",
  "lastName",
  "email",
  "phone",
  "city",
  "region",
  "agreements",
]

interface PaymentSession {
  clientSecret: string
  paymentIntentId: string
  payloadKey: string
}

function clean(value: string): string {
  return value.trim().replace(/\s+/g, " ")
}

/** True when the player books the room themselves (and so picks dates and beds). */
function booksRoom(f: FormState): boolean {
  return f.room === "own" || (f.room === "shared" && f.booker === "me")
}

function validate(f: FormState, agreed: Record<AgreementKey, boolean>): Errors {
  const e: Errors = {}
  if (!f.level) e.level = "Choose your level."
  if (!f.room) e.room = "Choose own room, shared room or staying elsewhere."
  if (f.room === "shared") {
    if (!f.booker) e.booker = "Tell us who is booking the room."
    if (!clean(f.roommate)) e.roommate = "Enter your roommate's name."
  }
  if (booksRoom(f)) {
    if (!f.checkIn || !f.checkOut || nightsBetween(f.checkIn, f.checkOut) < 1) {
      e.checkOut = "Check-out must be after check-in."
    } else if (f.checkIn < EARLIEST_CHECK_IN || f.checkOut > LATEST_CHECK_OUT) {
      e.checkOut = "Choose dates between March 14 and March 31, 2027."
    }
    if (!f.preference) e.preference = "Choose a bed preference."
  }
  if (!clean(f.firstName)) e.firstName = "Enter your first name."
  if (!clean(f.lastName)) e.lastName = "Enter your last name."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email address."
  if (f.phone.replace(/\D/g, "").length < 7) e.phone = "Enter your phone number."
  if (!clean(f.city)) e.city = "Enter your city."
  if (!clean(f.region)) e.region = "Enter your province or state."
  if (!Object.values(agreed).every(Boolean)) e.agreements = "Tick all four boxes to continue."
  return e
}

/** What the hotel costs for the current choice, always in USD. */
function hotelQuote(f: FormState) {
  const nights = booksRoom(f) ? nightsBetween(f.checkIn, f.checkOut) : BLOCK_NIGHTS
  const validNights = nights >= 1 ? nights : BLOCK_NIGHTS
  const roomTotal = hotelEstimate(validNights).totalCents
  return {
    nights: validNights,
    roomTotal,
    perPerson: Math.round(roomTotal / 2),
    ownTotal: hotelEstimate(f.room === "own" ? validNights : BLOCK_NIGHTS).totalCents,
    sharedEach: Math.round(hotelEstimate(f.room === "shared" && f.booker === "me" ? validNights : BLOCK_NIGHTS).totalCents / 2),
  }
}

function levelLabel(level: Level | ""): string {
  const found = LEVELS.find((l) => l.value === level)
  return found ? `${found.name} (${found.rating})` : ""
}

function preferenceLabel(pref: Preference | ""): string {
  return PREFERENCES.find((p) => p.value === pref)?.label ?? ""
}

/* ── Small pieces ──────────────────────────────────────────────── */

function Chevron() {
  return (
    <svg className={r.chev} aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function Expander({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className={r.exp}>
      <summary className={r.expSummary}>
        <span>{title}</span>
        <Chevron />
      </summary>
      <div className={r.expBody}>{children}</div>
    </details>
  )
}

function Ticks({ items }: { items: string[] }) {
  return (
    <ul className={r.ticks}>
      {items.map((item) => (
        <li key={item}>
          <Icon name="check" size={14} strokeWidth={3} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

function OptionCard({
  name,
  checked,
  onSelect,
  title,
  price,
  sub,
}: {
  name: string
  checked: boolean
  onSelect: () => void
  title: string
  price?: string
  sub?: string
}) {
  return (
    <label className={`${r.opt} ${checked ? r.optOn : ""}`}>
      <input type="radio" name={name} checked={checked} onChange={onSelect} className={r.optInput} />
      <span className={r.optDot} aria-hidden="true" />
      <span className={r.optText}>
        <span className={r.optTitle}>{title}</span>
        {price ? <span className={r.optPrice}>{price}</span> : null}
        {sub ? <span className={r.optSub}>{sub}</span> : null}
      </span>
    </label>
  )
}

function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="chip" aria-pressed={pressed} onClick={onClick}>
      <span className="tick">
        <Icon name="check" size={13} strokeWidth={3} />
      </span>
      {children}
    </button>
  )
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <span className="field-error" id={`${id}-error`}>
      {message}
    </span>
  ) : null
}

function PolicyModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="policy-overlay" onClick={onClose}>
      <div
        className={`policy-modal ${r.policyModal}`}
        role="dialog"
        aria-modal="true"
        aria-label="Cancellation policy"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="policy-x" type="button" aria-label="Close" onClick={onClose}>
          <Icon name="x" size={18} />
        </button>
        <h3 className="policy-h">Cancellation Policy</h3>
        <p className={r.policyK}>Pickleball registration</p>
        <p className={r.policyP}>
          <b>Free cancellation until {REFUND_DEADLINE}.</b>{" "}Cancel on or before that date for a full refund of your $700
          CAD fee and the HST you paid. From {NON_REFUNDABLE_FROM}, registrations are non-refundable. To cancel, email{" "}
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
        </p>
        <p className={r.policyK}>Hotel reservation</p>
        <p className={r.policyP}>
          <b>Free cancellation until 7 days before arrival</b>{" "}(March 14, 2027 for a March 21 arrival), subject to
          Marriott&apos;s exact cutoff time. After that, the reservation is non-refundable. Changes and cancellations are
          made directly with Marriott.
        </p>
        <p className={r.policyP}>
          Cancelling one doesn&apos;t cancel the other. We recommend travel insurance.
        </p>
        <button className="policy-done" type="button" onClick={onClose}>
          Got it
        </button>
      </div>
    </div>
  )
}

/* ── Stripe ────────────────────────────────────────────────────── */

function PaymentFields({
  onReady,
  onError,
  onComplete,
}: {
  onReady: (stripe: Stripe | null, elements: StripeElements | null) => void
  onError: (message: string) => void
  onComplete: (complete: boolean) => void
}) {
  const stripe = useStripe()
  const elements = useElements()
  useEffect(() => {
    onReady(stripe, elements)
  }, [stripe, elements, onReady])
  return (
    <div className="stripe-box">
      <PaymentElement
        options={{ layout: { type: "accordion", defaultCollapsed: false, radios: "always", spacedAccordionItems: false } }}
        onLoadError={(event) => onError(event.error?.message ?? "The secure payment form didn't load. Refresh and try again.")}
        onChange={(event) => onComplete(event.complete)}
      />
    </div>
  )
}

/* ── Page ──────────────────────────────────────────────────────── */

function PanelHead() {
  return (
    <div className="panel-head">
      <span className="eyebrow">Early bird registration</span>
      <h1 className="camp-title">Breakaway Florida 2027</h1>
      <div className="camp-meta">
        <div className="m">
          <span className="ico">
            <Icon name="cal" size={15} />
          </span>
          <span>
            <span className="k">Pickleball</span>
            <br />
            <span className="v">March 22–26, 2027</span>
          </span>
        </div>
        <div className="m">
          <span className="ico">
            <Icon name="pin" size={15} />
          </span>
          <span>
            <span className="k">Resort</span>
            <br />
            <span className="v">Marriott Harbor Beach, Fort Lauderdale</span>
          </span>
        </div>
      </div>
    </div>
  )
}

function Closed() {
  return (
    <div className="co-scope">
      <div className="backdrop bg-clean">
        <div className="shell view" style={{ maxWidth: 640 }}>
          <Link className="back-link" href="/florida">
            <Icon name="back" size={18} strokeWidth={2.5} /> Trip details
          </Link>
          <div className="panel">
            <PanelHead />
            <div className="panel-body">
              <h2 className="sec-title">Early bird registration has closed.</h2>
              <p className={r.closedP}>
                Still want to join? Email <a href={`mailto:${CONTACT}`}>{CONTACT}</a>{" "}and we&apos;ll help.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function RegistrationForm({ closed }: { closed: boolean }) {
  const [f, setF] = useState<FormState>(INITIAL)
  const [agreed, setAgreed] = useState<Record<AgreementKey, boolean>>({
    payment: false,
    cancellation: false,
    hotel: false,
    confirmation: false,
  })
  const [agreedAt, setAgreedAt] = useState<Partial<Record<AgreementKey, string>>>({})
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")
  const [preparing, setPreparing] = useState(false)
  const [paying, setPaying] = useState(false)
  const [policyOpen, setPolicyOpen] = useState(false)
  const [session, setSession] = useState<PaymentSession | null>(null)
  const [handles, setHandles] = useState<{ stripe: Stripe | null; elements: StripeElements | null }>({
    stripe: null,
    elements: null,
  })
  const [cardComplete, setCardComplete] = useState(false)
  const utm = useRef<Record<string, string>>({})
  const referrer = useRef("")

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const captured: Record<string, string> = {}
    for (const key of UTM_KEYS) {
      const value = params.get(key)
      if (value) captured[key] = value.slice(0, 200)
    }
    utm.current = captured
    referrer.current = (document.referrer || "").slice(0, 300)
  }, [])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setF((prev) => ({ ...prev, [key]: value }))

  const toggleAgreement = (key: AgreementKey, value: boolean) => {
    setAgreed((prev) => ({ ...prev, [key]: value }))
    setAgreedAt((prev) => ({ ...prev, [key]: value ? new Date().toISOString() : undefined }))
  }

  const quote = hotelQuote(f)
  const booking = booksRoom(f)

  const payload = useMemo(() => {
    const room =
      f.room === "own" || f.room === "shared"
        ? f.room === "shared" && f.booker === "roommate"
          ? { arrangement: "sharing", bookerName: clean(f.roommate) }
          : {
              arrangement: "booking",
              checkIn: f.checkIn,
              checkOut: f.checkOut,
              adults: f.room === "shared" ? 2 : Number(f.adults),
              children: f.room === "shared" ? 0 : Number(f.children),
              preference: f.preference || null,
              roommates: f.room === "shared" ? clean(f.roommate) : "",
              requests: f.requests.trim(),
            }
        : null
    return {
      trip: TRIP,
      firstName: clean(f.firstName),
      lastName: clean(f.lastName),
      email: f.email.trim().toLowerCase(),
      phone: f.phone.trim(),
      city: clean(f.city),
      region: clean(f.region),
      level: f.level,
      playWith: clean(f.playWith),
      stay: f.room === "elsewhere" ? "elsewhere" : f.room ? "marriott" : "",
      room,
      agreements: {
        paymentAcknowledgedAt: agreedAt.payment,
        cancellationAcceptedAt: agreedAt.cancellation,
        hotelTermsAcknowledgedAt: agreedAt.hotel,
        tripConfirmationAcknowledgedAt: agreedAt.confirmation,
      },
    }
  }, [f, agreedAt])
  const payloadKey = useMemo(() => JSON.stringify(payload), [payload])

  // A payment opened for different answers no longer matches: close it.
  useEffect(() => {
    if (session && session.payloadKey !== payloadKey) {
      setSession(null)
      setHandles({ stripe: null, elements: null })
      setCardComplete(false)
    }
  }, [payloadKey, session])

  // Re-check live once they've tried to continue.
  useEffect(() => {
    if (submitted) setErrors(validate(f, agreed))
  }, [f, agreed, submitted])

  const handleReady = useCallback((stripe: Stripe | null, elements: StripeElements | null) => {
    setHandles({ stripe, elements })
  }, [])

  const stripeOptions = useMemo(
    () =>
      session
        ? {
            clientSecret: session.clientSecret,
            appearance: {
              theme: "stripe" as const,
              variables: {
                colorPrimary: "#124A7A",
                colorText: "#111827",
                colorDanger: "#dc2626",
                borderRadius: "10px",
                fontFamily: "Geist, system-ui, sans-serif",
              },
            },
            loader: "auto" as const,
          }
        : null,
    [session],
  )

  if (closed) return <Closed />

  const revealed = Boolean(session)

  function editDetails() {
    setSession(null)
    setHandles({ stripe: null, elements: null })
    setCardComplete(false)
    setError("")
  }

  async function continueToPayment() {
    setSubmitted(true)
    const found = validate(f, agreed)
    setErrors(found)
    const first = FIELD_ORDER.find((key) => found[key])
    if (first) {
      setError("")
      document.getElementById(`fl-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" })
      return
    }
    if (!stripePublishableKey) {
      setError(`Secure payment isn't available right now. Email ${CONTACT} and we'll help.`)
      return
    }
    setPreparing(true)
    setError("")
    try {
      const res = await fetch(`${apiBase}/api/v1/public/trip-registrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          utm: Object.keys(utm.current).length ? utm.current : null,
          referrer: referrer.current || null,
        }),
      })
      const body = (await res.json().catch(() => null)) as
        | { clientSecret?: string; paymentIntentId?: string; amountTotalCents?: number; currency?: string; error?: string }
        | null
      if (!res.ok || !body?.clientSecret || !body.paymentIntentId) {
        throw new Error(body?.error || "We couldn't start the secure payment. Please try again.")
      }
      if (body.amountTotalCents !== TOTAL_TODAY_CENTS || (body.currency ?? "").toLowerCase() !== "cad") {
        throw new Error("The payment amount didn't match. Refresh the page and try again.")
      }
      setSession({ clientSecret: body.clientSecret, paymentIntentId: body.paymentIntentId, payloadKey })
      window.setTimeout(() => document.getElementById("payment")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60)
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't start the secure payment. Please try again.")
    } finally {
      setPreparing(false)
    }
  }

  async function completeRegistration() {
    if (!session) return
    const { stripe, elements } = handles
    if (!stripe || !elements) {
      setError("The secure payment form is still loading. Try again in a moment.")
      return
    }
    setPaying(true)
    setError("")
    try {
      const check = await elements.submit()
      if (check.error) throw new Error(check.error.message)
      const result = await stripe.confirmPayment({
        elements,
        clientSecret: session.clientSecret,
        confirmParams: {
          return_url: `${window.location.origin}/florida/register/confirmed`,
          payment_method_data: {
            billing_details: {
              name: `${clean(f.firstName)} ${clean(f.lastName)}`,
              email: f.email.trim().toLowerCase(),
              phone: f.phone.trim(),
            },
          },
        },
        redirect: "if_required",
      })
      if (result.error) throw new Error(result.error.message)
      const params = new URLSearchParams({
        payment_intent: result.paymentIntent?.id ?? session.paymentIntentId,
        payment_intent_client_secret: session.clientSecret,
      })
      window.location.href = `/florida/register/confirmed?${params.toString()}`
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your payment didn't go through. Please try again.")
      setPaying(false)
    }
  }

  const input = (
    key: keyof FormState,
    label: string,
    opts: { type?: string; autoComplete?: string; inputMode?: "tel" | "email" | "text"; optional?: boolean; placeholder?: string } = {},
  ) => (
    <div className="field">
      <label className="lbl" htmlFor={`fl-${key}`}>
        {label}
        {opts.optional ? <span className="opt"> (optional)</span> : <span className="req">*</span>}
      </label>
      <input
        id={`fl-${key}`}
        className={`inp${errors[key] ? " invalid" : ""}`}
        type={opts.type ?? "text"}
        autoComplete={opts.autoComplete}
        inputMode={opts.inputMode}
        placeholder={opts.placeholder}
        value={f[key]}
        onChange={(e) => set(key, e.target.value as never)}
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={errors[key] ? `fl-${key}-error` : undefined}
      />
      <FieldError id={`fl-${key}`} message={errors[key]} />
    </div>
  )

  /* Hotel wording shared by the recap and the summary. */
  const hotelLine =
    f.room === "own"
      ? `Own room · ${quote.nights} ${quote.nights === 1 ? "night" : "nights"}`
      : f.room === "shared"
        ? `Your share · ${quote.nights} nights`
        : f.room === "elsewhere"
          ? "Staying elsewhere"
          : "Choose a room option"
  const hotelAmount =
    f.room === "own"
      ? `${money(quote.roomTotal)} USD`
      : f.room === "shared"
        ? `${money(quote.perPerson)} USD`
        : f.room === "elsewhere"
          ? "None"
          : "—"
  const outsideBlock = booking && (f.checkIn < BLOCK_CHECK_IN || f.checkOut > BLOCK_CHECK_OUT)

  const hotelRecap =
    f.room === "elsewhere"
      ? "Staying elsewhere (pickleball only)"
      : f.room === "shared" && f.booker === "roommate"
        ? `Shared room booked by ${clean(f.roommate)}`
        : [
            f.room === "shared" ? `Shared room with ${clean(f.roommate)}, booked by you` : "Own room",
            `${stayRange(f.checkIn, f.checkOut)} (${quote.nights} ${quote.nights === 1 ? "night" : "nights"})`,
            f.room === "own"
              ? `${f.adults} ${f.adults === "1" ? "adult" : "adults"}${f.children !== "0" ? `, ${f.children} ${f.children === "1" ? "child" : "children"}` : ""}`
              : "",
            preferenceLabel(f.preference),
          ]
            .filter(Boolean)
            .join(" · ")

  return (
    <div className="co-scope">
      <div className="backdrop bg-clean">
        <div className="shell view">
          <Link className="back-link" href="/florida">
            <Icon name="back" size={18} strokeWidth={2.5} /> Trip details
          </Link>
          <div className="checkout-grid">
            <div className="panel">
              <PanelHead />

              <div className="panel-body">
                {/* 1 · Pickleball */}
                <div className="section">
                  <div className="sec-head">
                    <span className="sec-num">1</span>
                    <h3 className="sec-title">Pickleball</h3>
                    {revealed ? (
                      <button type="button" className="step-edit" onClick={editDetails}>
                        Edit
                      </button>
                    ) : null}
                  </div>

                  {revealed ? (
                    <div className="details-summary">
                      <div className="ds-group">
                        <span className="ds-k">Level</span>
                        <span className="ds-person">
                          <span className="ds-name">{levelLabel(f.level)}</span>
                          {clean(f.playWith) ? <span className="ds-sub">Playing with {clean(f.playWith)}</span> : null}
                        </span>
                      </div>
                      <div className="ds-group">
                        <span className="ds-k">Due now</span>
                        <span className="ds-sub">
                          {money(TOTAL_TODAY_CENTS)} CAD · free cancellation until {REFUND_DEADLINE}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="step-body">
                      <div className={r.cost}>
                        <div className={r.costHead}>
                          <span className={r.costLabel}>Pickleball total</span>
                          <span className={`${r.pill} ${r.pillNow}`}>Due now</span>
                        </div>
                        <p className={r.costAmount}>
                          $700 CAD <span>+ HST</span>
                        </p>
                        <p className={r.costSub}>
                          {money(TOTAL_TODAY_CENTS)} CAD today: {money(FEE_CENTS)} + {money(HST_CENTS)} HST (13%)
                        </p>
                        <p className={r.fact}>
                          <Icon name="check" size={15} strokeWidth={3} />
                          <span>
                            Free cancellation until <b>{REFUND_DEADLINE}</b>
                          </span>
                        </p>
                        <Expander title="What's included">
                          <Ticks items={PICKLEBALL_INCLUDES} />
                          <p className={r.expNote}>Limited to 32 players across all levels.</p>
                        </Expander>
                      </div>

                      <fieldset className={r.fieldset} id="fl-level">
                        <legend className="substep-title">
                          Your level<span className={r.req}>*</span>
                        </legend>
                        <div className={r.options}>
                          {LEVELS.map((level) => (
                            <OptionCard
                              key={level.value}
                              name="level"
                              checked={f.level === level.value}
                              onSelect={() => set("level", level.value)}
                              title={level.name}
                              sub={level.rating}
                            />
                          ))}
                        </div>
                        <FieldError id="fl-level" message={errors.level} />
                      </fieldset>

                      {input("playWith", "Anyone you'd like to play with?", { optional: true, autoComplete: "off" })}
                    </div>
                  )}
                </div>

                {/* 2 · Hotel room */}
                <div className="section">
                  <div className="sec-head">
                    <span className="sec-num">2</span>
                    <h3 className="sec-title">Hotel room</h3>
                    {revealed ? (
                      <button type="button" className="step-edit" onClick={editDetails}>
                        Edit
                      </button>
                    ) : null}
                  </div>

                  {revealed ? (
                    <div className="details-summary">
                      <div className="ds-group">
                        <span className="ds-k">Room</span>
                        <span className="ds-person">
                          <span className="ds-name">{hotelRecap}</span>
                          {clean(f.requests) && booking ? <span className="ds-sub">Requests: {clean(f.requests)}</span> : null}
                        </span>
                      </div>
                      {f.room !== "elsewhere" ? (
                        <div className="ds-group">
                          <span className="ds-k">Due later</span>
                          <span className="ds-sub">
                            {hotelAmount}, paid to Marriott after rooms are confirmed · free cancellation until 7 days
                            before arrival
                          </span>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <div className="step-body">
                      <div className={r.cost}>
                        <div className={r.costHead}>
                          <span className={r.costLabel}>Hotel room total</span>
                          <span className={`${r.pill} ${r.pillLater}`}>Due after rooms are confirmed</span>
                        </div>
                        <fieldset className={r.fieldset} id="fl-room">
                          <legend className={r.srOnly}>Your room</legend>
                          <div className={r.options}>
                            <OptionCard
                              name="room"
                              checked={f.room === "own"}
                              onSelect={() => set("room", "own")}
                              title="Own room"
                              price={`${money(quote.ownTotal)} USD`}
                              sub={`${f.room === "own" ? quote.nights : BLOCK_NIGHTS} nights · per room`}
                            />
                            <OptionCard
                              name="room"
                              checked={f.room === "shared"}
                              onSelect={() => set("room", "shared")}
                              title="Shared room"
                              price={`${money(quote.sharedEach)} USD`}
                              sub={`${f.room === "shared" && f.booker === "me" ? quote.nights : BLOCK_NIGHTS} nights · per person`}
                            />
                            <OptionCard
                              name="room"
                              checked={f.room === "elsewhere"}
                              onSelect={() => set("room", "elsewhere")}
                              title="Staying elsewhere"
                              price="No hotel cost"
                              sub="Pickleball only"
                            />
                          </div>
                          <FieldError id="fl-room" message={errors.room} />
                        </fieldset>
                        <p className={r.rate}>
                          Group rate, March 21–26, 2027: {money(ROOM_RATE_CENTS)} room + {money(RESORT_FEE_CENTS)} resort
                          fee + {money(NIGHTLY_TAX_CENTS)} tax (13%) = <b>{money(NIGHTLY_TOTAL_CENTS)} USD per night</b>
                        </p>
                        <p className={r.fact}>
                          <Icon name="check" size={15} strokeWidth={3} />
                          <span>
                            Free cancellation until <b>7 days before arrival</b>
                          </span>
                        </p>
                        <p className={r.fact}>
                          <Icon name="check" size={15} strokeWidth={3} />
                          <span>
                            Nothing charged today. Once rooms are confirmed, we&apos;ll send Marriott&apos;s booking link
                            and you pay Marriott directly.
                          </span>
                        </p>
                        <Expander title="What's included">
                          <Ticks items={RESORT_FEE_INCLUDES} />
                        </Expander>
                        <Expander title="Not included">
                          <ul className={r.dashes}>
                            {NOT_INCLUDED.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </Expander>
                      </div>

                      {f.room === "shared" ? (
                        <div className="substep">
                          <h4 className="substep-title">Who&apos;s booking the room?</h4>
                          <div className="chips" id="fl-booker" role="group" aria-label="Who's booking the room?">
                            <Chip pressed={f.booker === "me"} onClick={() => set("booker", "me")}>
                              I am
                            </Chip>
                            <Chip pressed={f.booker === "roommate"} onClick={() => set("booker", "roommate")}>
                              My roommate
                            </Chip>
                          </div>
                          <FieldError id="fl-booker" message={errors.booker} />
                          <div className={r.gapTop}>{input("roommate", "Roommate's name", { autoComplete: "off" })}</div>
                        </div>
                      ) : null}

                      {booking ? (
                        <div className="substep">
                          <h4 className="substep-title">Room details</h4>
                          <div className="field-row">
                            <div className="field">
                              <label className="lbl" htmlFor="fl-checkIn">
                                Check-in<span className="req">*</span>
                              </label>
                              <input
                                id="fl-checkIn"
                                className="inp"
                                type="date"
                                min={EARLIEST_CHECK_IN}
                                max={LATEST_CHECK_OUT}
                                value={f.checkIn}
                                onChange={(e) => set("checkIn", e.target.value)}
                              />
                            </div>
                            <div className="field">
                              <label className="lbl" htmlFor="fl-checkOut">
                                Check-out<span className="req">*</span>
                              </label>
                              <input
                                id="fl-checkOut"
                                className={`inp${errors.checkOut ? " invalid" : ""}`}
                                type="date"
                                min={EARLIEST_CHECK_IN}
                                max={LATEST_CHECK_OUT}
                                value={f.checkOut}
                                onChange={(e) => set("checkOut", e.target.value)}
                                aria-invalid={errors.checkOut ? true : undefined}
                                aria-describedby={errors.checkOut ? "fl-checkOut-error" : undefined}
                              />
                              <FieldError id="fl-checkOut" message={errors.checkOut} />
                            </div>
                          </div>
                          {f.room === "own" ? (
                            <div className={`field-row ${r.gapTop}`}>
                              <div className="field">
                                <label className="lbl" htmlFor="fl-adults">
                                  Adults in the room
                                </label>
                                <select id="fl-adults" className="inp" value={f.adults} onChange={(e) => set("adults", e.target.value)}>
                                  {[1, 2, 3, 4].map((n) => (
                                    <option key={n} value={n}>
                                      {n}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="field">
                                <label className="lbl" htmlFor="fl-children">
                                  Children
                                </label>
                                <select
                                  id="fl-children"
                                  className="inp"
                                  value={f.children}
                                  onChange={(e) => set("children", e.target.value)}
                                >
                                  {[0, 1, 2, 3, 4].map((n) => (
                                    <option key={n} value={n}>
                                      {n}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          ) : null}
                          <div className={r.gapTop}>
                            <span className={r.groupLbl} id="fl-preference-label">
                              Bed preference<span className={r.req}>*</span>
                            </span>
                            <div className="chips" id="fl-preference" role="group" aria-labelledby="fl-preference-label">
                              {PREFERENCES.map((pref) => (
                                <Chip key={pref.value} pressed={f.preference === pref.value} onClick={() => set("preference", pref.value)}>
                                  {pref.label}
                                </Chip>
                              ))}
                            </div>
                            <FieldError id="fl-preference" message={errors.preference} />
                          </div>
                          <div className={`field ${r.gapTop}`}>
                            <label className="lbl" htmlFor="fl-requests">
                              Requests<span className="opt"> (optional)</span>
                            </label>
                            <textarea
                              id="fl-requests"
                              className={`inp ${r.textarea}`}
                              rows={2}
                              maxLength={500}
                              value={f.requests}
                              onChange={(e) => set("requests", e.target.value)}
                            />
                          </div>
                          {outsideBlock || f.preference === "suite" ? (
                            <p className={r.note}>
                              {outsideBlock ? "Nights outside March 21–26 depend on availability and may cost more. " : ""}
                              {f.preference === "suite" ? "Marriott prices suite upgrades; the total above uses the group rate." : ""}
                            </p>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>

                {/* 3 · Your details */}
                <div className="section">
                  <div className="sec-head">
                    <span className="sec-num">3</span>
                    <h3 className="sec-title">Your details</h3>
                    {revealed ? (
                      <button type="button" className="step-edit" onClick={editDetails}>
                        Edit
                      </button>
                    ) : null}
                  </div>

                  {revealed ? (
                    <div className="details-summary">
                      <div className="ds-group">
                        <span className="ds-k">Player</span>
                        <span className="ds-person">
                          <span className="ds-name">
                            {clean(f.firstName)} {clean(f.lastName)}
                          </span>
                          <span className="ds-sub">
                            {f.email.trim().toLowerCase()} · {f.phone.trim()} · {clean(f.city)}, {clean(f.region)}
                          </span>
                        </span>
                      </div>
                      <div className="ds-group">
                        <span className="ds-k">Agreed</span>
                        <span className="ds-sub">Payment terms, cancellation policy, hotel terms and trip confirmation</span>
                      </div>
                    </div>
                  ) : (
                    <div className="step-body">
                      <div className="substep">
                        <div className="field-row">
                          {input("firstName", "First name", { autoComplete: "given-name" })}
                          {input("lastName", "Last name", { autoComplete: "family-name" })}
                        </div>
                        <div className="field-row">
                          {input("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
                          {input("phone", "Phone", { type: "tel", autoComplete: "tel", inputMode: "tel" })}
                        </div>
                        <div className="field-row">
                          {input("city", "City", { autoComplete: "address-level2" })}
                          {input("region", "Province / State", { autoComplete: "address-level1" })}
                        </div>
                      </div>

                      <div className="substep">
                        <h4 className="substep-title">Confirm &amp; agree</h4>
                        <div className="agreements" id="fl-agreements">
                          {AGREEMENTS.map((item) => (
                            <label key={item.key} className="check">
                              <input
                                type="checkbox"
                                checked={agreed[item.key]}
                                onChange={(e) => toggleAgreement(item.key, e.target.checked)}
                              />
                              <span className="box">
                                <Icon name="check" size={14} strokeWidth={3} />
                              </span>
                              <span className="txt">{item.text(() => setPolicyOpen(true))}</span>
                            </label>
                          ))}
                        </div>
                        <FieldError id="fl-agreements" message={errors.agreements} />
                      </div>

                      <div className="continue-wrap">
                        <button
                          type="button"
                          className="pay-btn continue-btn"
                          onClick={() => {
                            void continueToPayment()
                          }}
                          disabled={preparing}
                        >
                          <Icon name="card" size={20} strokeWidth={2.5} />
                          {preparing ? "Preparing secure payment…" : "Continue to Payment"}
                        </button>
                        <p className="continue-hint">
                          Opens the payment section below. You&apos;re only charged {money(TOTAL_TODAY_CENTS)} CAD for
                          pickleball.
                        </p>
                        {submitted && Object.keys(errors).length > 0 ? (
                          <div className="checkout-error" role="alert">
                            A few details still need your attention. Check the highlighted fields above.
                          </div>
                        ) : null}
                        {error ? (
                          <div className="checkout-error" role="alert">
                            {error}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  )}
                </div>

                {/* 4 · Payment */}
                <div className={`section pay-section${revealed ? " open reveal-section" : " locked"}`} id="payment">
                  <div className="sec-head">
                    <span className="sec-num">4</span>
                    <h3 className="sec-title">Payment</h3>
                    {revealed ? null : (
                      <span className="sec-lock">
                        <Icon name="lock" size={15} />
                      </span>
                    )}
                  </div>
                  {revealed && session && stripeOptions ? (
                    <>
                      <p className="sec-sub" style={{ display: "flex", alignItems: "center", gap: 7 }}>
                        <span style={{ display: "inline-flex", flex: "none" }}>
                          <Icon name="lock" size={14} />
                        </span>
                        Secure payment by Stripe. Only {money(TOTAL_TODAY_CENTS)} CAD for pickleball is charged today.
                      </p>
                      <Elements key={session.paymentIntentId} stripe={stripePromise} options={stripeOptions}>
                        <PaymentFields onReady={handleReady} onError={setError} onComplete={setCardComplete} />
                      </Elements>
                      {error ? (
                        <div className="checkout-error" role="alert">
                          {error}
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <p className="pay-collapsed-hint">Complete the details above to unlock payment.</p>
                  )}
                </div>
              </div>
            </div>

            <aside className="summary" aria-label="Registration summary">
              <div className="sum-card">
                <div className="sum-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/florida/pool.jpg" alt="The resort pool at Marriott Harbor Beach" />
                  <div className="ptitle">Breakaway Florida 2027</div>
                </div>
                <div className="sum-body">
                  <div className="sum-rows">
                    <div className="r">
                      <Icon name="cal" size={15} />
                      <span>
                        <b>March 22–26, 2027</b> · five mornings
                      </span>
                    </div>
                    <div className="r">
                      <Icon name="pin" size={15} />
                      <span>
                        <b>Marriott Harbor Beach</b>, Fort Lauderdale
                      </span>
                    </div>
                    <div className="r">
                      <Icon name="users" size={15} />
                      <span>
                        <b>32 players</b>{" "}across three levels
                      </span>
                    </div>
                  </div>
                  <div className="price-rows">
                    <div className="pr">
                      <span>Pickleball registration</span>
                      <span>{money(FEE_CENTS)}</span>
                    </div>
                    <div className="pr">
                      <span>HST (13%)</span>
                      <span>{money(HST_CENTS)}</span>
                    </div>
                  </div>
                  <div className="total-row">
                    <span className="k">Due now</span>
                    <span className="v">
                      {money(TOTAL_TODAY_CENTS)}
                      <small>CAD</small>
                    </span>
                  </div>

                  <div className={r.later} aria-live="polite">
                    <div className={r.laterHead}>
                      <span>Hotel</span>
                      <span>Paid later to Marriott</span>
                    </div>
                    <div className={r.laterRow}>
                      <span>{hotelLine}</span>
                      <span>{hotelAmount}</span>
                    </div>
                  </div>

                  {revealed ? (
                    <button
                      type="button"
                      className="pay-btn"
                      onClick={() => {
                        void completeRegistration()
                      }}
                      disabled={paying || !handles.stripe || !handles.elements || !cardComplete}
                    >
                      {paying ? "Processing…" : `Complete Registration — ${money(TOTAL_TODAY_CENTS)} CAD`}
                      {paying ? null : <Icon name="arrow" size={20} strokeWidth={2.5} />}
                    </button>
                  ) : (
                    <div className="sum-cta-msg">
                      <span className="scm-ic">
                        <Icon name="user" size={15} />
                      </span>
                      Complete your details to continue.
                    </div>
                  )}
                </div>
              </div>
              <div className="trust">
                <span className="ico">
                  <Icon name="shield" size={17} />
                </span>
                <span className="t">
                  <b>Free cancellation until {REFUND_DEADLINE}.</b>{" "}If the trip doesn&apos;t go ahead, you get a full
                  refund.
                </span>
              </div>
            </aside>
          </div>
        </div>
      </div>
      {policyOpen ? <PolicyModal onClose={() => setPolicyOpen(false)} /> : null}
    </div>
  )
}
