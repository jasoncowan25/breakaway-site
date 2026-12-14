"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js"
import { loadStripe, type Stripe, type StripeElements } from "@stripe/stripe-js"

import s from "../florida.module.css"
import r from "./register.module.css"
import {
  BLOCK_CHECK_IN,
  BLOCK_CHECK_OUT,
  EARLIEST_CHECK_IN,
  FEE_CENTS,
  HST_CENTS,
  LATEST_CHECK_OUT,
  NIGHTLY_TAX_CENTS,
  NIGHTLY_TOTAL_CENTS,
  RESORT_FEE_CENTS,
  ROOM_RATE_CENTS,
  SHARED_PER_PERSON_CENTS,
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

type Level = "intermediate" | "intermediate_advanced" | "advanced"
type Stay = "marriott" | "elsewhere"
type Arrangement = "booking" | "sharing"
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
  { value: "suite", label: "Upgrade to Suite" },
  { value: "no_preference", label: "No preference" },
]

const AGREEMENTS: { key: AgreementKey; text: ReactNode }[] = [
  {
    key: "payment",
    text: (
      <>
        I understand that I am paying $700 CAD (plus HST) for my pickleball registration and that accommodation is
        booked and paid separately.
      </>
    ),
  },
  {
    key: "cancellation",
    text: <>I have read and agree to the pickleball registration cancellation policy.</>,
  },
  {
    key: "hotel",
    text: (
      <>
        I understand that hotel reservations are subject to Marriott&apos;s separate booking and cancellation policies
        and that I am responsible for my own hotel expenses.
      </>
    ),
  },
  {
    key: "confirmation",
    text: (
      <>
        I understand that the trip is subject to final confirmation by Breakaway and that I will receive a full refund if
        the trip does not proceed.
      </>
    ),
  },
]

interface FormState {
  firstName: string
  lastName: string
  email: string
  phone: string
  city: string
  region: string
  level: Level | ""
  playWith: string
  stay: Stay | ""
  arrangement: Arrangement | ""
  bookerName: string
  checkIn: string
  checkOut: string
  adults: string
  children: string
  preference: Preference | ""
  roommates: string
  requests: string
}

const INITIAL: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  city: "",
  region: "",
  level: "",
  playWith: "",
  stay: "",
  arrangement: "",
  bookerName: "",
  checkIn: BLOCK_CHECK_IN,
  checkOut: BLOCK_CHECK_OUT,
  adults: "1",
  children: "0",
  preference: "",
  roommates: "",
  requests: "",
}

type Errors = Partial<Record<keyof FormState | "agreements", string>>

interface PaymentSession {
  clientSecret: string
  paymentIntentId: string
  payloadKey: string
}

function clean(value: string): string {
  return value.trim().replace(/\s+/g, " ")
}

function validate(f: FormState, agreed: Record<AgreementKey, boolean>): Errors {
  const e: Errors = {}
  if (!clean(f.firstName)) e.firstName = "Enter your first name."
  if (!clean(f.lastName)) e.lastName = "Enter your last name."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email address."
  if (f.phone.replace(/\D/g, "").length < 7) e.phone = "Enter your phone number."
  if (!clean(f.city)) e.city = "Enter your city."
  if (!clean(f.region)) e.region = "Enter your province or state."
  if (!f.level) e.level = "Choose your current playing level."
  if (!f.stay) e.stay = "Tell us where you'll be staying."
  if (f.stay === "marriott") {
    if (!f.arrangement) e.arrangement = "Choose your room arrangement."
    if (f.arrangement === "sharing" && !clean(f.bookerName)) e.bookerName = "Enter the name of the guest booking the room."
    if (f.arrangement === "booking") {
      if (!f.checkIn || !f.checkOut || nightsBetween(f.checkIn, f.checkOut) < 1) {
        e.checkOut = "Check-out must be after check-in."
      } else if (f.checkIn < EARLIEST_CHECK_IN || f.checkOut > LATEST_CHECK_OUT) {
        e.checkOut = "Choose dates in March 2027."
      }
      if (!f.preference) e.preference = "Choose a room preference."
    }
  }
  if (!Object.values(agreed).every(Boolean)) e.agreements = "Tick all four boxes to continue."
  return e
}

const FIELD_ORDER: (keyof Errors)[] = [
  "firstName",
  "lastName",
  "email",
  "phone",
  "city",
  "region",
  "level",
  "stay",
  "arrangement",
  "bookerName",
  "checkOut",
  "preference",
  "agreements",
]

/* ── Summary ───────────────────────────────────────────────────── */

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? r.sumTotal : r.sumLine}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}

function Summary({ f }: { f: FormState }) {
  const nights = f.arrangement === "booking" ? nightsBetween(f.checkIn, f.checkOut) : 0
  const hotel = hotelEstimate(nights)
  const outsideBlock = f.arrangement === "booking" && (f.checkIn < BLOCK_CHECK_IN || f.checkOut > BLOCK_CHECK_OUT)
  const splitting = f.arrangement === "booking" && (Number(f.adults) >= 2 || clean(f.roommates) !== "")

  return (
    <div className={r.summary} aria-live="polite">
      <p className={r.sumTitle}>Your Registration Summary</p>

      <div className={r.sumBlock}>
        <p className={r.sumHeading}>Pickleball</p>
        <p className={r.sumMeta}>
          Breakaway Florida 2027
          <br />
          March 22–26, 2027 · 1 player
        </p>
        <Line label="Early bird registration" value={`${money(FEE_CENTS)} CAD`} />
        <Line label="HST (13%)" value={`${money(HST_CENTS)} CAD`} />
        <Line label="Total due today" value={`${money(TOTAL_TODAY_CENTS)} CAD`} strong />
      </div>

      {f.stay === "marriott" ? (
        <div className={r.sumBlock}>
          <p className={r.sumHeading}>Accommodation</p>
          {f.arrangement === "booking" && nights > 0 ? (
            <>
              <p className={r.sumMeta}>
                Marriott Harbor Beach Resort &amp; Spa
                <br />
                {stayRange(f.checkIn, f.checkOut)} · 1 room · {nights} {nights === 1 ? "night" : "nights"}
              </p>
              <p className={r.sumNightly}>
                Per night: {money(ROOM_RATE_CENTS)} room + {money(RESORT_FEE_CENTS)} resort fee + {money(NIGHTLY_TAX_CENTS)}{" "}
                taxes = {money(NIGHTLY_TOTAL_CENTS)} USD
              </p>
              <Line label="Room charges" value={`${money(hotel.roomCents)} USD`} />
              <Line label="Resort fees" value={`${money(hotel.resortFeeCents)} USD`} />
              <Line label="Taxes" value={`${money(hotel.taxCents)} USD`} />
              <Line label="Estimated hotel total" value={`${money(hotel.totalCents)} USD`} strong />
              {splitting ? (
                <p className={r.sumNote}>Split between two guests: {money(Math.round(hotel.totalCents / 2))} USD each.</p>
              ) : null}
              {f.preference === "suite" ? (
                <p className={r.sumNote}>Suite upgrades are priced by Marriott. This estimate uses the group room rate.</p>
              ) : null}
              {outsideBlock ? (
                <p className={r.sumNote}>Nights outside March 21–26 are subject to availability and may have a different rate.</p>
              ) : null}
              <p className={r.sumPaid}>Paid separately to Marriott.</p>
            </>
          ) : f.arrangement === "sharing" ? (
            <>
              <p className={r.sumMeta}>
                Sharing a room booked by {clean(f.bookerName) || "another guest"}
                <br />
                March 21–26, 2027 · 5 nights
              </p>
              <Line label="Estimated share" value={`${money(SHARED_PER_PERSON_CENTS)} USD`} strong />
              <p className={r.sumNote}>Based on two guests splitting a five-night room equally.</p>
              <p className={r.sumPaid}>Paid separately to Marriott.</p>
            </>
          ) : (
            <p className={r.sumMeta}>Choose your room arrangement to see your hotel estimate.</p>
          )}
        </div>
      ) : f.stay === "elsewhere" ? (
        <div className={r.sumBlock}>
          <p className={r.sumHeading}>Accommodation</p>
          <p className={r.sumMeta}>Staying elsewhere. No hotel charges.</p>
        </div>
      ) : null}

      <p className={r.sumFoot}>
        Breakaway only charges your pickleball registration today. Hotel amounts are estimates in US dollars, paid
        directly to Marriott.
      </p>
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
    <PaymentElement
      options={{ layout: { type: "accordion", defaultCollapsed: false, radios: "always", spacedAccordionItems: false } }}
      onLoadError={(event) => onError(event.error?.message ?? "The secure payment form didn't load. Refresh and try again.")}
      onChange={(event) => onComplete(event.complete)}
    />
  )
}

/* ── Form ──────────────────────────────────────────────────────── */

export function RegistrationForm({ cancellationPolicy }: { cancellationPolicy: ReactNode }) {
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
  const [session, setSession] = useState<PaymentSession | null>(null)
  const [handles, setHandles] = useState<{ stripe: Stripe | null; elements: StripeElements | null }>({
    stripe: null,
    elements: null,
  })
  const [cardComplete, setCardComplete] = useState(false)
  const utm = useRef<Record<string, string>>({})
  const referrer = useRef("")
  const paymentRef = useRef<HTMLDivElement>(null)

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

  const payload = useMemo(() => {
    const room =
      f.stay !== "marriott"
        ? null
        : f.arrangement === "sharing"
          ? { arrangement: "sharing", bookerName: clean(f.bookerName) }
          : {
              arrangement: "booking",
              checkIn: f.checkIn,
              checkOut: f.checkOut,
              adults: Number(f.adults),
              children: Number(f.children),
              preference: f.preference || null,
              roommates: clean(f.roommates),
              requests: f.requests.trim(),
            }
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
      stay: f.stay,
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

  // Any change after payment opened means the PaymentIntent no longer carries
  // the current answers: close the card form so they continue again.
  useEffect(() => {
    if (session && session.payloadKey !== payloadKey) {
      setSession(null)
      setHandles({ stripe: null, elements: null })
      setCardComplete(false)
    }
  }, [payloadKey, session])

  // Re-check errors live once they've tried to continue.
  useEffect(() => {
    if (submitted) setErrors(validate(f, agreed))
  }, [f, agreed, submitted])

  const handleReady = useCallback((stripe: Stripe | null, elements: StripeElements | null) => {
    setHandles({ stripe, elements })
  }, [])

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
      setError("Secure payment isn't available right now. Email hello@breakawaypickleball.ca and we'll help.")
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
      window.setTimeout(() => paymentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50)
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

  const fieldError = (key: keyof Errors) =>
    errors[key] ? (
      <span className={r.fieldError} id={`fl-${key}-error`}>
        {errors[key]}
      </span>
    ) : null

  const textField = (
    key: keyof FormState,
    label: string,
    props: { type?: string; autoComplete?: string; optional?: boolean; inputMode?: "tel" | "email" | "text" } = {},
  ) => (
    <label className={s.field} htmlFor={`fl-${key}`}>
      <span>
        {label}
        {props.optional ? <span className={r.optional}> (optional)</span> : null}
      </span>
      <input
        id={`fl-${key}`}
        className={s.input}
        type={props.type ?? "text"}
        autoComplete={props.autoComplete}
        inputMode={props.inputMode}
        value={f[key]}
        onChange={(e) => set(key, e.target.value as never)}
        aria-invalid={errors[key as keyof Errors] ? true : undefined}
        aria-describedby={errors[key as keyof Errors] ? `fl-${key}-error` : undefined}
      />
      {fieldError(key as keyof Errors)}
    </label>
  )

  const paymentReady = Boolean(session && handles.stripe && handles.elements)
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
                borderRadius: "8px",
                fontFamily: "Geist, system-ui, sans-serif",
              },
            },
            loader: "auto" as const,
          }
        : null,
    [session],
  )

  return (
    <div className={r.formGrid}>
      <div className={r.formCol}>
        {/* 1 · Your information */}
        <section className={r.stepCard} aria-labelledby="fl-step-info">
          <h3 id="fl-step-info" className={r.stepHeading}>
            <span className={r.stepBadge}>1</span>Your Information
          </h3>
          <div className={r.fields}>
            <div className={s.row2}>
              {textField("firstName", "First name", { autoComplete: "given-name" })}
              {textField("lastName", "Last name", { autoComplete: "family-name" })}
            </div>
            <div className={s.row2}>
              {textField("email", "Email address", { type: "email", autoComplete: "email", inputMode: "email" })}
              {textField("phone", "Phone number", { type: "tel", autoComplete: "tel", inputMode: "tel" })}
            </div>
            <div className={s.row2}>
              {textField("city", "City", { autoComplete: "address-level2" })}
              {textField("region", "Province / State", { autoComplete: "address-level1" })}
            </div>
          </div>
        </section>

        {/* 2 · Pickleball profile */}
        <section className={r.stepCard} aria-labelledby="fl-step-profile">
          <h3 id="fl-step-profile" className={r.stepHeading}>
            <span className={r.stepBadge}>2</span>Your Pickleball Profile
          </h3>
          <fieldset className={s.fieldset} id="fl-level" aria-describedby={errors.level ? "fl-level-error" : undefined}>
            <legend className={s.legend}>Current playing level</legend>
            <div className={s.levels}>
              {LEVELS.map((level) => (
                <label key={level.value} className={s.levelOption}>
                  <input
                    type="radio"
                    name="level"
                    value={level.value}
                    checked={f.level === level.value}
                    onChange={() => set("level", level.value)}
                  />
                  <span className={s.levelText}>
                    <span className={s.levelName}>{level.name}</span>
                    <span className={s.levelNote}>{level.rating}</span>
                  </span>
                </label>
              ))}
            </div>
            {fieldError("level")}
          </fieldset>
          {textField("playWith", "Is there someone you'd like to play with?", { optional: true })}
        </section>

        {/* 3 · Accommodation */}
        <section className={r.stepCard} aria-labelledby="fl-step-stay">
          <h3 id="fl-step-stay" className={r.stepHeading}>
            <span className={r.stepBadge}>3</span>Accommodation
          </h3>
          <fieldset className={s.fieldset} id="fl-stay" aria-describedby={errors.stay ? "fl-stay-error" : undefined}>
            <legend className={s.legend}>Where will you be staying?</legend>
            <div className={s.levels}>
              <label className={s.levelOption}>
                <input type="radio" name="stay" checked={f.stay === "marriott"} onChange={() => set("stay", "marriott")} />
                <span className={s.levelText}>
                  <span className={s.levelName}>At the Marriott with Breakaway</span>
                  <span className={s.levelNote}>Group rate, booked directly with Marriott</span>
                </span>
              </label>
              <label className={s.levelOption}>
                <input type="radio" name="stay" checked={f.stay === "elsewhere"} onChange={() => set("stay", "elsewhere")} />
                <span className={s.levelText}>
                  <span className={s.levelName}>Staying elsewhere</span>
                  <span className={s.levelNote}>Pickleball only</span>
                </span>
              </label>
            </div>
            {fieldError("stay")}
          </fieldset>

          {f.stay === "marriott" ? (
            <div className={r.subStep}>
              <fieldset
                className={s.fieldset}
                id="fl-arrangement"
                aria-describedby={errors.arrangement ? "fl-arrangement-error" : undefined}
              >
                <legend className={s.legend}>Room arrangements</legend>
                <div className={s.levels}>
                  <label className={s.levelOption}>
                    <input
                      type="radio"
                      name="arrangement"
                      checked={f.arrangement === "booking"}
                      onChange={() => set("arrangement", "booking")}
                    />
                    <span className={s.levelText}>
                      <span className={s.levelName}>I will be booking my own room</span>
                    </span>
                  </label>
                  <label className={s.levelOption}>
                    <input
                      type="radio"
                      name="arrangement"
                      checked={f.arrangement === "sharing"}
                      onChange={() => set("arrangement", "sharing")}
                    />
                    <span className={s.levelText}>
                      <span className={s.levelName}>I will be sharing a room booked by another guest</span>
                    </span>
                  </label>
                </div>
                {fieldError("arrangement")}
              </fieldset>

              {f.arrangement === "sharing"
                ? textField("bookerName", "Name of the guest booking the room", { autoComplete: "off" })
                : null}

              {f.arrangement === "booking" ? (
                <div className={r.fields}>
                  <div className={s.row2}>
                    <label className={s.field} htmlFor="fl-checkIn">
                      <span>Check-in date</span>
                      <input
                        id="fl-checkIn"
                        className={s.input}
                        type="date"
                        min={EARLIEST_CHECK_IN}
                        max={LATEST_CHECK_OUT}
                        value={f.checkIn}
                        onChange={(e) => set("checkIn", e.target.value)}
                      />
                    </label>
                    <label className={s.field} htmlFor="fl-checkOut">
                      <span>Check-out date</span>
                      <input
                        id="fl-checkOut"
                        className={s.input}
                        type="date"
                        min={EARLIEST_CHECK_IN}
                        max={LATEST_CHECK_OUT}
                        value={f.checkOut}
                        onChange={(e) => set("checkOut", e.target.value)}
                        aria-invalid={errors.checkOut ? true : undefined}
                        aria-describedby={errors.checkOut ? "fl-checkOut-error" : undefined}
                      />
                      {fieldError("checkOut")}
                    </label>
                  </div>
                  <div className={s.row2}>
                    <label className={s.field} htmlFor="fl-adults">
                      <span>Number of adults</span>
                      <select
                        id="fl-adults"
                        className={s.input}
                        value={f.adults}
                        onChange={(e) => set("adults", e.target.value)}
                      >
                        {[1, 2, 3, 4].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className={s.field} htmlFor="fl-children">
                      <span>Number of children</span>
                      <select
                        id="fl-children"
                        className={s.input}
                        value={f.children}
                        onChange={(e) => set("children", e.target.value)}
                      >
                        {[0, 1, 2, 3, 4].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <fieldset
                    className={s.fieldset}
                    id="fl-preference"
                    aria-describedby={errors.preference ? "fl-preference-error" : undefined}
                  >
                    <legend className={s.legend}>Room preference</legend>
                    <div className={r.prefGrid}>
                      {PREFERENCES.map((pref) => (
                        <label key={pref.value} className={s.levelOption}>
                          <input
                            type="radio"
                            name="preference"
                            checked={f.preference === pref.value}
                            onChange={() => set("preference", pref.value)}
                          />
                          <span className={s.levelName}>{pref.label}</span>
                        </label>
                      ))}
                    </div>
                    {fieldError("preference")}
                  </fieldset>
                  {textField("roommates", "Names of guests sharing your room", { optional: true, autoComplete: "off" })}
                  <label className={s.field} htmlFor="fl-requests">
                    <span>
                      Any additional requests?<span className={r.optional}> (optional)</span>
                    </span>
                    <textarea
                      id="fl-requests"
                      className={r.textarea}
                      rows={3}
                      maxLength={500}
                      value={f.requests}
                      onChange={(e) => set("requests", e.target.value)}
                    />
                  </label>
                  <p className={r.hint}>
                    Room preferences are subject to availability and are confirmed directly by Marriott. Additional nights
                    and upgrades may be subject to different rates.
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}

          <p className={r.hint}>
            Each pickleball participant must complete their own registration. Non-playing guests do not need to register
            for pickleball.
          </p>
        </section>

        {/* Summary inline on small screens */}
        <div className={r.summaryInline}>
          <Summary f={f} />
        </div>

        {/* 4 · Cancellation policy */}
        <section className={r.stepCard} aria-labelledby="fl-step-cancel" id="cancellation">
          <h3 id="fl-step-cancel" className={r.stepHeading}>
            <span className={r.stepBadge}>4</span>Cancellation Policy
          </h3>
          {cancellationPolicy}
        </section>

        {/* 5 · Review & payment */}
        <section className={r.stepCard} aria-labelledby="fl-step-pay">
          <h3 id="fl-step-pay" className={r.stepHeading}>
            <span className={r.stepBadge}>5</span>Review &amp; Payment
          </h3>
          <fieldset
            className={`${s.fieldset} ${r.agreements}`}
            id="fl-agreements"
            aria-describedby={errors.agreements ? "fl-agreements-error" : undefined}
          >
            <legend className={r.srOnly}>Before you pay</legend>
            {AGREEMENTS.map((item) => (
              <label key={item.key} className={s.agree}>
                <input
                  type="checkbox"
                  checked={agreed[item.key]}
                  onChange={(e) => toggleAgreement(item.key, e.target.checked)}
                />
                <span>{item.text}</span>
              </label>
            ))}
            {fieldError("agreements")}
          </fieldset>

          <div className={r.dueToday}>
            <div>
              <p className={r.dueLabel}>Total due today</p>
              <p className={r.dueBreakdown}>
                {money(FEE_CENTS)} registration + {money(HST_CENTS)} HST (13%)
              </p>
            </div>
            <p className={r.dueAmount}>{money(TOTAL_TODAY_CENTS)} CAD</p>
          </div>

          {submitted && Object.keys(errors).length > 0 ? (
            <p className={s.error} role="alert">
              A few details still need your attention. Check the highlighted fields above.
            </p>
          ) : null}
          {error ? (
            <p className={s.error} role="alert">
              {error}
            </p>
          ) : null}

          {!session ? (
            <button type="button" className={s.submit} onClick={continueToPayment} disabled={preparing}>
              {preparing ? "Preparing secure payment…" : "Continue to Secure Payment"}
            </button>
          ) : (
            <div ref={paymentRef} className={r.payment}>
              {stripeOptions ? (
                <Elements key={session.paymentIntentId} stripe={stripePromise} options={stripeOptions}>
                  <PaymentFields onReady={handleReady} onError={setError} onComplete={setCardComplete} />
                </Elements>
              ) : null}
              <button
                type="button"
                className={`${s.submit} ${r.payButton}`}
                onClick={completeRegistration}
                disabled={paying || !paymentReady}
                aria-disabled={!cardComplete || undefined}
              >
                {paying ? "Processing…" : `Complete Registration — ${money(TOTAL_TODAY_CENTS)} CAD`}
              </button>
            </div>
          )}

          <p className={r.secure}>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="11" x="3" y="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Secure payment powered by Stripe.
          </p>
          <p className={r.hint}>
            You will only be charged for your pickleball registration today. No hotel charges will be collected by
            Breakaway.
          </p>
        </section>
      </div>

      <aside className={r.summaryAside} aria-label="Your registration summary">
        <Summary f={f} />
      </aside>
    </div>
  )
}
