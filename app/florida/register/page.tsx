import type { Metadata } from "next"
import type { ReactNode } from "react"

import s from "../florida.module.css"
import r from "./register.module.css"
import {
  BLOCK_TOTAL_CENTS,
  FEE_CENTS,
  HST_CENTS,
  NIGHTLY_TAX_CENTS,
  NIGHTLY_TOTAL_CENTS,
  NON_REFUNDABLE_FROM,
  REFUND_DEADLINE,
  REGISTRATION_CLOSES_AT,
  RESORT_FEE_CENTS,
  ROOM_RATE_CENTS,
  SHARED_PER_PERSON_CENTS,
  TOTAL_TODAY_CENTS,
  money,
} from "./pricing"
import { RegistrationForm } from "./registration-form"

/*
 * Private early bird registration page. Shared by link with select players:
 * not linked from /florida or anywhere else on the site, kept out of the
 * sitemap, and marked noindex.
 */
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Register | Breakaway Florida 2027",
  description: "Early bird registration for Breakaway Florida 2027, March 22–26, 2027 in Fort Lauderdale.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
}

/* ── Icons (lucide paths) ──────────────────────────────────────── */

function Icon({ size = 20, width = 2, children }: { size?: number; width?: number; children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flex: "none" }}
    >
      {children}
    </svg>
  )
}

const P = {
  calendar: (
    <>
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  check: <path d="M20 6 9 17l-5-5" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  arrow: <path d="M5 12h14M12 5l7 7-7 7" />,
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </>
  ),
}

/* ── Content ───────────────────────────────────────────────────── */

const EXPERIENCE = [
  "Five mornings of organized pickleball",
  "Two hours of scheduled play each morning",
  "Three hours of professional coaching throughout the week",
  "Reserved pickleball courts",
  "Level-based groups",
  "Organized games and rotations",
  "Prizes and giveaways",
  "On-site coordination by the Breakaway team",
]

const LEVELS = [
  { name: "Intermediate", rating: "3.0–3.5" },
  { name: "Intermediate Advanced", rating: "3.75–4.25" },
  { name: "Advanced", rating: "4.5+" },
]

const RESORT_FEE_INCLUDES = [
  { strong: "One hour of additional court booking time", rest: " per room, per day" },
  { strong: "One beach chair", rest: " per registered guest, per day" },
  { strong: "One-hour water sports rental", rest: " per day for up to two people: surfboards, paddleboards, boogie boards or kayaks (weather permitting)" },
  { strong: "Two fitness classes", rest: " per day (reservations required)" },
  { strong: "Two one-hour bicycle rentals", rest: " per day" },
  { strong: "One hour of beach games", rest: ": giant Jenga, Connect 4, bocce ball and horseshoes" },
  { strong: "$25 USD spa credit", rest: " on services of 50 minutes or longer (not salon services)" },
  { strong: "Resort-wide Wi-Fi", rest: " for browsing and email" },
]

const NOT_INCLUDED = [
  { strong: "Flights and airport transfers.", rest: " The resort is 4.5 miles from Fort Lauderdale airport (FLL). A taxi is about $20–25 USD each way." },
  { strong: "Parking.", rest: " Valet is $65 USD and self-parking $59 USD per night, plus 7% sales tax." },
  { strong: "Your hotel room, resort fee and hotel taxes,", rest: " booked and paid directly with Marriott." },
  { strong: "HST (13%)", rest: ` on the $700 registration fee, added at checkout (${money(HST_CENTS)} CAD).` },
  { strong: "Meals and drinks.", rest: "" },
  { strong: "Spa services, extra activities and personal expenses.", rest: "" },
  { strong: "Travel insurance.", rest: " We recommend it." },
]

const STEPS = [
  {
    title: "Register for pickleball",
    body: `Complete your registration and pay your $700 CAD pickleball fee (plus HST) by December 27 to secure early bird pricing.`,
  },
  {
    title: "Tell us your accommodation plans",
    body: "Staying at the resort? Let us know your preferred dates, room type and who you'll be sharing with.",
  },
  {
    title: "Book your hotel directly",
    body: "Once the group is confirmed, we'll send Marriott's private reservation link so you can book your room with your own credit card.",
  },
  {
    title: "See you in Florida!",
    body: "We'll share your playing schedule, group assignments and everything you need to know before your trip.",
  },
]

function CancellationPolicy() {
  return (
    <div className={r.policyWrap}>
      <p className={r.policyIntro}>Your pickleball registration and hotel reservation have separate cancellation policies.</p>
      <div className={r.policyGrid}>
        <article className={r.policy}>
          <p className={r.cardEyebrow}>Pickleball registration</p>
          <h4 className={r.policyTitle}>100% refundable through {REFUND_DEADLINE}.</h4>
          <p>
            Cancel on or before {REFUND_DEADLINE} for a full refund of your $700 CAD registration fee and the HST you
            paid.
          </p>
          <p>Beginning {NON_REFUNDABLE_FROM}, pickleball registrations are non-refundable.</p>
          <p>
            To cancel your registration, contact <a href="mailto:hello@breakawaypickleball.ca">hello@breakawaypickleball.ca</a>.
          </p>
        </article>
        <article className={r.policy}>
          <p className={r.cardEyebrow}>Hotel reservation</p>
          <h4 className={r.policyTitle}>Free cancellation up to 7 days before arrival.</h4>
          <p>
            For guests arriving March 21, 2027, the cancellation deadline is March 14, 2027, subject to the exact cutoff
            time specified by Marriott. After the deadline, hotel reservations are non-refundable under the proposed hotel
            policy.
          </p>
          <p>
            All hotel changes and cancellations are made directly with Marriott. Your Marriott reservation confirmation
            will contain the applicable cancellation terms.
          </p>
        </article>
      </div>
      <p className={r.policyNote}>
        Cancelling your hotel reservation does not automatically cancel your pickleball registration, and vice versa. We
        recommend purchasing travel insurance to protect your trip against unexpected changes.
      </p>
    </div>
  )
}

export default function FloridaRegisterPage() {
  const closed = Date.now() >= REGISTRATION_CLOSES_AT

  return (
    <main className={`${s.page} ${r.page}`}>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className={s.hero} aria-labelledby="fl-reg-title">
        <img src="/florida/hero.jpg" alt="" className={s.heroImg} fetchPriority="high" />
        <div className={s.heroShade} />
        <div className={`${s.container} ${s.heroInner}`}>
          <span className={s.badge}>{closed ? "Early Bird Registration Closed" : "Early Bird Registration"}</span>
          <h1 id="fl-reg-title" className={s.h1}>
            Breakaway Florida 2027
          </h1>
          <p className={r.heroTagline}>Five days of pickleball in paradise.</p>
          <p className={s.heroSub}>
            Spend your mornings playing pickleball, improving your game and meeting great people. Spend your afternoons on
            the beach, by the pool or back on the courts for a rematch. Join us for the full resort experience or simply
            meet us on the courts.
          </p>
          <div className={s.heroCtas}>
            <a href="#register" className={s.btnLime}>
              {closed ? "Registration Details" : "Register Now"}
              <Icon size={18}>{P.arrow}</Icon>
            </a>
            <a href="#cost" className={s.btnOutline}>
              What Will It Cost?
            </a>
          </div>
        </div>
      </section>

      {/* ── Facts ────────────────────────────────────────── */}
      <div className={`${s.container} ${s.factsWrap}`}>
        <div className={s.facts}>
          <div className={s.fact}>
            <span className={s.factIcon}>
              <Icon size={22}>{P.calendar}</Icon>
            </span>
            <span className={s.factText}>
              <span className={s.factLabel}>When</span>
              <span className={s.factValue}>March 22–26, 2027</span>
              <span className={s.factNote}>Morning sessions, Friday optional</span>
            </span>
          </div>
          <div className={s.fact}>
            <span className={s.factIcon}>
              <Icon size={22}>{P.pin}</Icon>
            </span>
            <span className={s.factText}>
              <span className={s.factLabel}>Where</span>
              <span className={s.factValue}>Fort Lauderdale, Florida</span>
              <span className={s.factNote}>Marriott Harbor Beach Resort &amp; Spa</span>
            </span>
          </div>
          <div className={s.fact}>
            <span className={s.factIcon}>
              <Icon size={22}>{P.clock}</Icon>
            </span>
            <span className={s.factText}>
              <span className={s.factLabel}>Early bird registration</span>
              <span className={s.factValue}>Register by December 27</span>
              <span className={s.factNote}>End of day, December 27, 2026</span>
            </span>
          </div>
        </div>
      </div>

      {/* ── The pickleball experience ────────────────────── */}
      <section id="experience" className={`${r.section} ${s.anchor}`} aria-labelledby="fl-exp-title">
        <div className={`${s.container} ${r.split}`}>
          <div className={r.splitMain}>
            <div className={s.stack12}>
              <p className={s.eyebrow}>The Pickleball Experience</p>
              <h2 id="fl-exp-title" className={s.h2}>
                One fee covers the entire week.
              </h2>
            </div>
            <div className={r.priceTag}>
              <span className={r.priceBig}>$700 CAD</span>
              <span className={r.priceUnit}>per player, plus HST</span>
            </div>
            <ul className={r.checkList}>
              {EXPERIENCE.map((item) => (
                <li key={item}>
                  <span className={r.checkIcon}>
                    <Icon size={16} width={3}>
                      {P.check}
                    </Icon>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className={r.scheduleNote}>
              <p className={r.scheduleDates}>Monday, March 22 – Friday, March 26</p>
              <p>Morning sessions between 8 AM and 12 PM. Friday participation is optional.</p>
            </div>
          </div>

          <aside className={r.levelsCard} aria-labelledby="fl-levels-title">
            <p className={s.eyebrow}>Accommodated skill levels</p>
            <h3 id="fl-levels-title" className={r.cardHeading}>
              Three groups, split by level
            </h3>
            <ul className={r.levelList}>
              {LEVELS.map((level) => (
                <li key={level.name}>
                  <span className={r.levelListName}>{level.name}</span>
                  <span className={r.levelListRating}>{level.rating}</span>
                </li>
              ))}
            </ul>
            <p className={r.levelCap}>Limited to 32 players across all levels.</p>
          </aside>
        </div>
      </section>

      {/* ── Stay with us ─────────────────────────────────── */}
      <section id="stay" className={`${r.sectionWash} ${s.anchor}`} aria-labelledby="fl-stay-title">
        <div className={s.container}>
          <div className={r.stayHead}>
            <figure className={r.stayFigure}>
              <img src="/florida/pool.jpg" alt="The resort's lagoon-style pool, framed by palm trees" className={s.coverImg} loading="lazy" />
            </figure>
            <div className={r.stayIntro}>
              <p className={s.eyebrow}>Stay With Us</p>
              <h2 id="fl-stay-title" className={s.h2}>
                Fort Lauderdale Marriott Harbor Beach Resort &amp; Spa
              </h2>
              <p className={s.lead}>
                Enjoy a private beachfront resort with oceanfront dining, a lagoon-style pool, a full-service spa and
                pickleball courts just steps from your room.
              </p>
              <p className={s.lead}>We&apos;ve arranged a preferred group rate exclusively for Breakaway guests.</p>
              <dl className={r.stayDates}>
                <div>
                  <dt>Check-in</dt>
                  <dd>Sunday, March 21, 2027</dd>
                </div>
                <div>
                  <dt>Check-out</dt>
                  <dd>Friday, March 26, 2027</dd>
                </div>
                <div>
                  <dt>Length</dt>
                  <dd>5 nights</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className={r.stayGrid}>
            <div className={r.rateCard}>
              <p className={r.cardEyebrow}>Your preferred room rate</p>
              <table className={r.rateTable}>
                <tbody>
                  <tr>
                    <th scope="row">Room rate</th>
                    <td>{money(ROOM_RATE_CENTS)} USD</td>
                  </tr>
                  <tr>
                    <th scope="row">Daily resort fee</th>
                    <td>{money(RESORT_FEE_CENTS)} USD</td>
                  </tr>
                  <tr>
                    <th scope="row">Taxes (13%)</th>
                    <td>{money(NIGHTLY_TAX_CENTS)} USD</td>
                  </tr>
                  <tr className={r.rateSubtotal}>
                    <th scope="row">Total per night</th>
                    <td>{money(NIGHTLY_TOTAL_CENTS)} USD</td>
                  </tr>
                  <tr className={r.rateTotal}>
                    <th scope="row">Total for 5 nights</th>
                    <td>{money(BLOCK_TOTAL_CENTS)} USD</td>
                  </tr>
                </tbody>
              </table>
              <p className={r.fine}>All amounts are per room, including the current resort fee and applicable taxes.</p>
              <div className={r.shareBox}>
                <p className={r.shareTitle}>Sharing a room?</p>
                <p className={r.shareAmount}>{money(SHARED_PER_PERSON_CENTS)} USD per person</p>
                <p className={r.fine}>Based on two guests sharing one room for five nights and splitting the cost equally.</p>
              </div>
              <p className={r.fine}>
                All hotel reservations are made directly with Marriott. Guests are responsible for their own room charges,
                taxes, resort fees and incidentals. Room types and bedding preferences are subject to availability.
              </p>
            </div>

            <div className={r.includedCard}>
              <p className={r.cardEyebrow}>Included with your daily resort fee</p>
              <ul className={r.bulletList}>
                {RESORT_FEE_INCLUDES.map((item) => (
                  <li key={item.strong}>
                    <span className={r.checkIcon}>
                      <Icon size={14} width={3}>
                        {P.check}
                      </Icon>
                    </span>
                    <span>
                      <strong>{item.strong}</strong>
                      {item.rest}
                    </span>
                  </li>
                ))}
              </ul>
              <p className={r.fine}>Resort fee inclusions are set by Marriott and may change.</p>
              <div className={r.elsewhereBox}>
                <p className={r.shareTitle}>Staying somewhere else?</p>
                <p>No problem. You can join us for the full pickleball experience without staying at the resort.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── What will your trip cost? ────────────────────── */}
      <section id="cost" className={`${r.section} ${s.anchor}`} aria-labelledby="fl-cost-title">
        <div className={`${s.container} ${r.stack40}`}>
          <div className={s.sectionHead}>
            <div className={s.stack12}>
              <p className={s.eyebrow}>What Will Your Trip Cost?</p>
              <h2 id="fl-cost-title" className={s.h2}>
                Choose the option that suits you.
              </h2>
            </div>
          </div>

          <div className={r.options}>
            <article className={r.option}>
              <p className={r.optionLabel}>Option 1</p>
              <h3 className={r.optionTitle}>Pickleball only</h3>
              <p className={r.optionCad}>
                $700 CAD <span>per player, plus HST</span>
              </p>
              <p className={r.optionNote}>Includes the complete pickleball program.</p>
            </article>
            <article className={`${r.option} ${r.optionFeatured}`}>
              <p className={r.optionLabel}>Option 2</p>
              <h3 className={r.optionTitle}>Pickleball + Shared Room</h3>
              <p className={r.optionCad}>
                $700 CAD <span>per player, plus HST</span>
              </p>
              <p className={r.optionPlus}>+</p>
              <p className={r.optionUsd}>
                {money(SHARED_PER_PERSON_CENTS)} USD <span>per person</span>
              </p>
              <p className={r.optionNote}>Based on two guests sharing one room for five nights.</p>
            </article>
            <article className={r.option}>
              <p className={r.optionLabel}>Option 3</p>
              <h3 className={r.optionTitle}>Pickleball + Private Room</h3>
              <p className={r.optionCad}>
                $700 CAD <span>per player, plus HST</span>
              </p>
              <p className={r.optionPlus}>+</p>
              <p className={r.optionUsd}>
                {money(BLOCK_TOTAL_CENTS)} USD <span>per room</span>
              </p>
              <p className={r.optionNote}>Based on one guest occupying a room for five nights.</p>
            </article>
          </div>

          <div className={r.costGrid}>
            <div className={r.important}>
              <p className={r.importantTitle}>
                <Icon size={18}>{P.info}</Icon>
                Important
              </p>
              <p>
                Your pickleball registration is paid to <strong>Breakaway in Canadian dollars</strong>:{" "}
                {money(FEE_CENTS)} plus {money(HST_CENTS)} HST, {money(TOTAL_TODAY_CENTS)} CAD in total.
              </p>
              <p>
                Your accommodation is booked and paid <strong>separately to Marriott in US dollars</strong>.
              </p>
              <p>Flights, transportation, meals, parking and personal expenses are additional.</p>
            </div>
            <div className={r.notIncluded}>
              <p className={r.cardEyebrow}>Not included</p>
              <ul className={r.bulletList}>
                {NOT_INCLUDED.map((item) => (
                  <li key={item.strong}>
                    <span className={r.xIcon}>
                      <Icon size={13} width={3}>
                        {P.x}
                      </Icon>
                    </span>
                    <span>
                      <strong>{item.strong}</strong>
                      {item.rest}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── How registration works ───────────────────────── */}
      <section className={s.how} aria-labelledby="fl-how-title">
        <div className={`${s.container} ${s.howInner}`}>
          <div className={s.sectionHead}>
            <div className={s.stack12}>
              <p className={s.eyebrow}>How Registration Works</p>
              <h2 id="fl-how-title" className={s.h2}>
                Four simple steps.
              </h2>
            </div>
          </div>
          <ol className={r.steps}>
            {STEPS.map((step, i) => (
              <li key={step.title} className={s.howCard}>
                <span className={r.stepNum}>{i + 1}</span>
                <h3 className={s.howTitle}>{step.title}</h3>
                <p className={s.howBody}>{step.body}</p>
              </li>
            ))}
          </ol>
          <div className={r.howNotes}>
            <p>Your registration is fully refundable if Breakaway is unable to confirm the trip.</p>
            <p>Please wait for our confirmation before making non-refundable travel arrangements.</p>
          </div>
        </div>
      </section>

      {/* ── Register ─────────────────────────────────────── */}
      <section id="register" className={`${r.registerSection} ${s.anchor}`} aria-labelledby="fl-register-title">
        <div className={s.container}>
          <div className={r.registerHead}>
            <p className={s.registerEyebrow}>{closed ? "Early bird registration" : "Register now"}</p>
            <h2 id="fl-register-title" className={s.registerTitle}>
              {closed ? "Early bird registration has closed." : "Save your spot in Florida."}
            </h2>
            <p className={s.registerLead}>
              {closed
                ? "Thanks for your interest. Email hello@breakawaypickleball.ca and we'll let you know what's possible."
                : "Each pickleball participant completes their own registration. Non-playing guests don't need to register."}
            </p>
          </div>
          {closed ? null : <RegistrationForm cancellationPolicy={<CancellationPolicy />} />}
        </div>
      </section>

    </main>
  )
}
