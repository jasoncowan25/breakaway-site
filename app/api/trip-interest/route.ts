import type { NextRequest } from "next/server"

// Same-origin proxy for trip "register your interest" forms (first: /florida).
// Forwards the submission to the Breakaway API's public intake endpoint
// server-side with the shared intake secret, so the secret stays off the
// client and there's no cross-origin CORS. Same shape as /api/camp-alerts.

const API_BASE = (
  process.env.NEXT_PUBLIC_BREAKAWAY_API_URL ??
  process.env.BREAKAWAY_API_URL ??
  "https://api.breakawaypickleball.ca"
).replace(/\/$/, "")

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i
const TRIPS = new Set(["florida-2027"])
const LEVELS = new Set(["intermediate", "intermediate_advanced", "advanced"])

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "")

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 })
  }

  if (!TRIPS.has(str(body.trip))) {
    return Response.json({ ok: false, error: "Unknown trip" }, { status: 400 })
  }
  if (!LEVELS.has(str(body.level))) {
    return Response.json({ ok: false, error: "Choose a level" }, { status: 400 })
  }
  if (!str(body.firstName) || !str(body.lastName)) {
    return Response.json({ ok: false, error: "Name is required" }, { status: 400 })
  }
  if (!EMAIL_RE.test(str(body.email))) {
    return Response.json({ ok: false, error: "Invalid email" }, { status: 400 })
  }
  if (str(body.phone).length < 7) {
    return Response.json({ ok: false, error: "Phone is required" }, { status: 400 })
  }
  if (body.goodFit !== true) {
    return Response.json({ ok: false, error: "Please tick the box to continue" }, { status: 400 })
  }
  // Staying elsewhere, pickleball only. Anything but true means a resort stay.
  body.pickleballOnly = body.pickleballOnly === true

  const secret = process.env.TRIP_INTEREST_INTAKE_SECRET ?? process.env.CAMP_ALERTS_INTAKE_SECRET
  if (!secret) {
    console.error("[trip-interest proxy] TRIP_INTEREST_INTAKE_SECRET / CAMP_ALERTS_INTAKE_SECRET is not set")
    return Response.json({ ok: false, error: "Intake not configured" }, { status: 500 })
  }

  try {
    const upstream = await fetch(`${API_BASE}/api/v1/public/trip-interest`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify(body),
    })

    if (!upstream.ok) {
      const detail = await upstream.json().catch(() => ({}))
      console.error("[trip-interest proxy] upstream error", upstream.status, detail)
      return Response.json({ ok: false, error: "Upstream error" }, { status: 502 })
    }

    return Response.json({ ok: true }, { status: 200 })
  } catch (err) {
    console.error("[trip-interest proxy] request failed", err)
    return Response.json({ ok: false, error: "Upstream unreachable" }, { status: 502 })
  }
}

export function GET() {
  return new Response("Method Not Allowed", { status: 405 })
}
