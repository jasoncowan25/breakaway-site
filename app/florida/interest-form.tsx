"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"

import s from "./florida.module.css"
import { PHONE_PATTERN, PHONE_PLACEHOLDER, formatTripPhone } from "./phone"

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]
const EMAIL = "hello@breakawaypickleball.ca"

type Level = "intermediate" | "intermediate_advanced" | "advanced"
type Done = { firstName: string; email: string; level: Level; pickleballOnly: boolean }

const LEVELS: { value: Level; name: string; note: string }[] = [
  { value: "intermediate", name: "Intermediate", note: "Rated 3.0–3.5 · 16 spots" },
  { value: "intermediate_advanced", name: "Intermediate-Advanced", note: "Rated 3.75–4.25 · 8 spots" },
  { value: "advanced", name: "Advanced", note: "Rated 4.5+ · 8 spots" },
]

const LEVEL_NAMES = Object.fromEntries(LEVELS.map((l) => [l.value, l.name])) as Record<Level, string>

export function InterestForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle")
  const [done, setDone] = useState<Done | null>(null)
  const utm = useRef<Record<string, string>>({})
  const referrer = useRef("")
  const doneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const captured: Record<string, string> = {}
    for (const key of UTM_KEYS) {
      const value = params.get(key)
      if (value) captured[key] = value
    }
    utm.current = captured
    referrer.current = document.referrer || ""
  }, [])

  useEffect(() => {
    if (done) doneRef.current?.focus()
  }, [done])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const get = (k: string) => String(fd.get(k) ?? "").trim()
    const level = get("level") as Level
    const firstName = get("firstName")
    const email = get("email")
    const pickleballOnly = fd.get("pickleballOnly") === "on"

    // Bots fill every field; people never see this one.
    if (get("company")) {
      setDone({ firstName, email, level, pickleballOnly })
      return
    }

    setStatus("sending")
    try {
      const res = await fetch("/api/trip-interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trip: "florida-2027",
          level,
          firstName,
          lastName: get("lastName"),
          email,
          phone: get("phone"),
          goodFit: fd.get("agree") === "on",
          pickleballOnly,
          source: utm.current.utm_source || "florida_page",
          utm: utm.current,
          referrer: referrer.current || null,
        }),
      })
      const data = (await res.json().catch(() => null)) as { ok?: boolean } | null
      if (!res.ok || !data?.ok) throw new Error("Request failed")
      form.reset()
      setStatus("idle")
      setDone({ firstName, email, level, pickleballOnly })
    } catch {
      setStatus("error")
    }
  }

  if (done) {
    const label = LEVEL_NAMES[done.level] ?? "your"
    return (
      <div className={s.done} ref={doneRef} tabIndex={-1} role="status">
        <span className={s.doneIcon}>
          <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21.801 10A10 10 0 1 1 17 3.335" />
            <path d="m9 11 3 3L22 4" />
          </svg>
        </span>
        <h3 className={s.doneTitle}>You&apos;re on the list.</h3>
        <p className={s.doneBody}>
          Thanks{done.firstName ? `, ${done.firstName}` : ""}. We&apos;ll email{" "}
          {done.pickleballOnly ? "pickleball-only pricing" : "pricing"} for the {label} group
          {done.email ? ` to ${done.email}` : ""} shortly.
        </p>
        <button type="button" className={s.again} onClick={() => setDone(null)}>
          Register Another Player
        </button>
      </div>
    )
  }

  const sending = status === "sending"

  return (
    <form className={s.form} onSubmit={onSubmit}>
      <fieldset className={s.fieldset} disabled={sending}>
        <legend className={s.legend}>Your level</legend>
        <div className={s.levels}>
          {LEVELS.map((l) => (
            <label key={l.value} className={s.levelOption}>
              <input type="radio" name="level" value={l.value} required />
              <span className={s.levelText}>
                <span className={s.levelName}>{l.name}</span>
                <span className={s.levelNote}>{l.note}</span>
              </span>
            </label>
          ))}
        </div>
        <label className={s.stayOption}>
          <input type="checkbox" name="pickleballOnly" />
          <span>
            I&apos;m staying elsewhere. Register me for the pickleball only.
          </span>
        </label>
      </fieldset>

      <div className={s.row2}>
        <label className={s.field}>
          First name
          <input className={s.input} type="text" name="firstName" autoComplete="given-name" required maxLength={120} disabled={sending} />
        </label>
        <label className={s.field}>
          Last name
          <input className={s.input} type="text" name="lastName" autoComplete="family-name" required maxLength={120} disabled={sending} />
        </label>
      </div>
      <label className={s.field}>
        Email
        <input className={s.input} type="email" name="email" autoComplete="email" required maxLength={200} disabled={sending} />
      </label>
      <label className={s.field}>
        Phone
        <input
          className={s.input}
          type="tel"
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          placeholder={PHONE_PLACEHOLDER}
          required
          pattern={PHONE_PATTERN}
          title="Enter a 10-digit phone number, like (416) 555-0142"
          maxLength={20}
          onChange={(e) => {
            e.currentTarget.value = formatTripPhone(e.currentTarget.value)
          }}
          disabled={sending}
        />
      </label>

      <div className={s.honeypot} aria-hidden="true">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className={s.agree}>
        <input type="checkbox" name="agree" required disabled={sending} />
        I love pickleball and will be a great addition to the group. Send me the information and pricing.
      </label>

      {status === "error" && (
        <p className={s.error} role="alert">
          Something went wrong and we didn&apos;t get your registration. Please try again, or email us at{" "}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>
      )}

      <button type="submit" className={s.submit} disabled={sending}>
        {sending ? "Sending…" : "Register Interest"}
        {!sending && (
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        )}
      </button>
      <p className={s.micro}>We&apos;ll only email you about Breakaway. No spam.</p>
    </form>
  )
}
