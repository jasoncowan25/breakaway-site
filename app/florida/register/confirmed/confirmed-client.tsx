"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"

import { Icon } from "@/components/Icon"
import r from "../register.module.css"
import { REFUND_DEADLINE, money } from "../pricing"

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
      <div className={`success-card ${r.stateCard}`} aria-busy="true">
        <p>Confirming your registration…</p>
      </div>
    )
  }

  if (view.kind === "processing") {
    return (
      <div className={`success-card ${r.stateCard}`}>
        <h1>Your payment is processing.</h1>
        <p>
          This can take a moment. We&apos;ll email your confirmation as soon as it clears. Questions? Write to{" "}
          <a href="mailto:hello@breakawaypickleball.ca">hello@breakawaypickleball.ca</a>.
        </p>
      </div>
    )
  }

  if (view.kind === "failed" || view.kind === "error") {
    return (
      <div className={`success-card ${r.stateCard}`}>
        <h1>{view.kind === "failed" ? "Your payment didn't go through." : "We couldn't load your registration."}</h1>
        <p>
          {view.kind === "failed"
            ? "You haven't been charged. Go back and try again with another card."
            : "If you completed payment, your confirmation email is on its way. Otherwise, go back and try again."}{" "}
          Questions? Write to <a href="mailto:hello@breakawaypickleball.ca">hello@breakawaypickleball.ca</a>.
        </p>
        <a href="/florida/register" className={r.stateBtn}>
          Back to registration
        </a>
      </div>
    )
  }

  const { reg } = view
  const atMarriott = reg.stay === "marriott"
  const sharing = reg.roomArrangement === "sharing"

  return (
    <div className="success-card">
      <div className="success-top">
        <div className="success-badge">
          <Icon name="check" size={40} strokeWidth={3} />
        </div>
        <h1>You&apos;re registered{reg.firstName ? `, ${reg.firstName}` : ""}!</h1>
        <div className="order">
          Registration <b>#{reg.reference}</b>
        </div>
      </div>

      <div className="success-camp">
        <span className="eb">{reg.subtotalCents === 70_000 ? "Early bird registration" : "Registration"}</span>
        <div className="nm">Breakaway Florida 2027</div>
        <div className="wc">March 21–26, 2027 · Marriott Harbor Beach, Fort Lauderdale</div>
        <div className="wc">Check in Sunday, March 21 · Pickleball March 22–26 · Check out Friday, March 26</div>
      </div>

      <div className="success-facts">
        <div className="f">
          <div className="k">Paid</div>
          <div className="v">
            {money(reg.amountTotalCents)} CAD
            <span className="sub">
              {money(reg.subtotalCents)} + {money(reg.taxCents)} HST
            </span>
          </div>
        </div>
        <div className="f">
          <div className="k">Level</div>
          <div className="v">{reg.levelLabel}</div>
        </div>
        <div className="f">
          <div className="k">Confirmation sent to</div>
          <div className="v">{reg.email}</div>
        </div>
      </div>

      {atMarriott ? (
        <p className={r.notice}>
          Your hotel room isn&apos;t reserved yet. {sharing ? "It will be booked" : "You'll book it"}{" "}directly with Marriott:
          Marriott will send the hotel reservation link once the rooms are allocated.
        </p>
      ) : null}

      <div className="success-acct">
        <div className="acct-note plain">
          <span className="an-ico">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/breakaway-monogram.png" alt="Breakaway" />
          </span>
          <div className="an-copy">
            <div className="an-h">What happens next</div>
            <ol className={r.next}>
              <li>We will send trip confirmation separately.</li>
              {atMarriott ? (
                <li>
                  {sharing
                    ? `Marriott will send the hotel reservation link to ${reg.bookerName || "the guest booking your room"} once the rooms are allocated.`
                    : "Marriott will send you the hotel reservation link once the rooms are allocated."}
                </li>
              ) : null}
              <li>Free cancellation until {REFUND_DEADLINE}. After that, you can transfer your spot to another player.</li>
            </ol>
            <div className="an-p">
              Please wait for our trip confirmation before booking non-refundable travel. Questions?{" "}
              <a href="mailto:hello@breakawaypickleball.ca">hello@breakawaypickleball.ca</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
