"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"

import s from "../../florida.module.css"
import r from "../register.module.css"
import { money } from "../pricing"

const apiBase = (process.env.NEXT_PUBLIC_BREAKAWAY_API_URL ?? "https://api.breakawaypickleball.ca").replace(/\/$/, "")

interface Registration {
  status: string
  paid: boolean
  amountTotalCents: number
  subtotalCents: number
  taxCents: number
  firstName: string
  email: string
  levelLabel: string
  stay: "marriott" | "elsewhere"
  roomArrangement: "booking" | "sharing" | null
  bookerName: string | null
  reference: string
}

type View =
  | { kind: "loading" }
  | { kind: "paid"; reg: Registration }
  | { kind: "processing" }
  | { kind: "failed" }
  | { kind: "error" }

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function ConfirmedClient() {
  const params = useSearchParams()
  const paymentIntent = params.get("payment_intent")
  const clientSecret = params.get("payment_intent_client_secret")
  const [view, setView] = useState<View>({ kind: "loading" })

  useEffect(() => {
    if (!paymentIntent || !clientSecret) {
      setView({ kind: "error" })
      return
    }
    let cancelled = false
    const url = `${apiBase}/api/v1/public/trip-registrations/${encodeURIComponent(paymentIntent)}?client_secret=${encodeURIComponent(clientSecret)}`
    ;(async () => {
      // Retry while the payment settles or the registration is still being recorded.
      for (let attempt = 0; attempt < 8 && !cancelled; attempt++) {
        try {
          const res = await fetch(url, { cache: "no-store" })
          if (res.status === 503) {
            await sleep(1500)
            continue
          }
          if (!res.ok) throw new Error(String(res.status))
          const reg = (await res.json()) as Registration
          if (reg.paid) {
            if (!cancelled) setView({ kind: "paid", reg })
            return
          }
          if (reg.status === "processing" || reg.status === "requires_capture") {
            if (!cancelled) setView({ kind: "processing" })
            await sleep(2500)
            continue
          }
          if (!cancelled) setView({ kind: "failed" })
          return
        } catch {
          await sleep(1500)
        }
      }
      if (!cancelled) setView((prev) => (prev.kind === "loading" ? { kind: "error" } : prev))
    })()
    return () => {
      cancelled = true
    }
  }, [paymentIntent, clientSecret])

  if (view.kind === "loading") {
    return (
      <div className={r.confirmCard} aria-busy="true">
        <p className={r.confirmLead}>Confirming your registration…</p>
      </div>
    )
  }

  if (view.kind === "processing") {
    return (
      <div className={r.confirmCard}>
        <h1 className={r.confirmTitle}>Your payment is processing.</h1>
        <p className={r.confirmLead}>
          This can take a moment. We&apos;ll email your confirmation as soon as it clears. Questions? Write to{" "}
          <a href="mailto:hello@breakawaypickleball.ca">hello@breakawaypickleball.ca</a>.
        </p>
      </div>
    )
  }

  if (view.kind === "failed" || view.kind === "error") {
    return (
      <div className={r.confirmCard}>
        <h1 className={r.confirmTitle}>
          {view.kind === "failed" ? "Your payment didn't go through." : "We couldn't load your registration."}
        </h1>
        <p className={r.confirmLead}>
          {view.kind === "failed"
            ? "You haven't been charged. Go back to the registration page to try again with another card."
            : "If you completed payment, your confirmation email is on its way. Otherwise, go back and try again."}{" "}
          Questions? Write to <a href="mailto:hello@breakawaypickleball.ca">hello@breakawaypickleball.ca</a>.
        </p>
        <p>
          <a href="/florida/register#register" className={s.btnLime}>
            Back to registration
          </a>
        </p>
      </div>
    )
  }

  const { reg } = view
  const atMarriott = reg.stay === "marriott"
  const sharing = reg.roomArrangement === "sharing"

  return (
    <div className={r.confirmCard}>
      <span className={r.confirmIcon}>
        <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </span>
      <div className={s.stack12}>
        <p className={s.eyebrow}>Breakaway Florida 2027</p>
        <h1 className={r.confirmTitle}>You&apos;re registered{reg.firstName ? `, ${reg.firstName}` : ""}!</h1>
        <p className={r.confirmLead}>
          We&apos;re looking forward to seeing you in Florida. Your early bird pickleball registration has been received.
        </p>
      </div>

      <div className={r.paidBox}>
        <div>
          <p className={r.dueLabel} style={{ color: "var(--lime-700)" }}>
            Amount paid
          </p>
          <p className={r.fine}>
            {money(reg.subtotalCents)} registration + {money(reg.taxCents)} HST · {reg.levelLabel}
          </p>
        </div>
        <p className={r.paidAmount}>{money(reg.amountTotalCents)} CAD</p>
      </div>

      <div className={s.stack12}>
        <h2 className={r.cardHeading}>What happens next?</h2>
        <ol className={r.nextList}>
          <li>We&apos;ll confirm the trip following the early bird registration deadline on December 27.</li>
          {atMarriott ? (
            <li>
              {sharing
                ? `We'll send Marriott's private reservation link to ${reg.bookerName || "the guest booking your room"}, with instructions to complete the booking.`
                : "We'll send you Marriott's private reservation link with instructions to complete your booking."}
            </li>
          ) : null}
          <li>Keep an eye on your inbox for updates from the Breakaway team.</li>
        </ol>
      </div>

      {atMarriott ? (
        <p className={r.notice}>
          Your hotel room has not yet been reserved. {sharing ? "The room will need to be booked" : "You will need to complete your reservation"} directly
          with Marriott.
        </p>
      ) : null}

      <p className={r.hint}>
        We&apos;ve emailed a confirmation to <strong>{reg.email}</strong>. Please wait for our trip confirmation before
        making non-refundable travel arrangements.
      </p>

      <p className={r.signoff}>
        Questions? <a href="mailto:hello@breakawaypickleball.ca">hello@breakawaypickleball.ca</a>
        <br />
        <br />
        See you on the courts!
        <strong>The Breakaway Team</strong>
      </p>
      <p className={r.fine}>Registration #{reg.reference}</p>
    </div>
  )
}
