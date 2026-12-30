import type { Metadata } from "next"
import type { ReactNode } from "react"

import { JsonLd } from "@/components/JsonLd"
import { breadcrumbJsonLd, eventJsonLd, faqJsonLd } from "@/lib/seo"

import { InterestForm } from "./interest-form"
import { ResortMap } from "./resort-map"
import s from "./florida.module.css"

const canonical = "/florida"
const TITLE = "Breakaway Florida 2027 | 5 Days Of Pickleball In Fort Lauderdale"
const DESCRIPTION =
  "Five days of pickleball at the Fort Lauderdale Marriott Harbor Beach Resort & Spa, March 21–26, 2027: check in Sunday, March 21, pickleball March 22–26, check out Friday, March 26. 32 players in three groups by level, pro training from Breakaway on 3 of 5 days. Register your interest for pricing."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical },
  openGraph: {
    title: "Breakaway Florida · March 21–26, 2027",
    description:
      "Five days of pickleball at an oceanfront resort in Fort Lauderdale. 32 players in three groups by level, with pro training from Breakaway.",
    url: canonical,
    images: [
      {
        url: "/florida/hero.jpg",
        width: 1104,
        height: 652,
        alt: "Aerial view of the resort pool, palm trees, beach and courts",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/florida/hero.jpg"],
  },
}

/* ── Icons (lucide paths) ──────────────────────────────────────── */

function Icon({
  size = 20,
  stroke = "currentColor",
  width = 2,
  className,
  children,
}: {
  size?: number
  stroke?: string
  width?: number
  className?: string
  children: ReactNode
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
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
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </>
  ),
  tag: (
    <>
      <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
      <circle cx="7.5" cy="7.5" r="1" />
    </>
  ),
  activity: (
    <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  check: <path d="M20 6 9 17l-5-5" />,
  plane: (
    <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
  ),
  bed: <path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9" />,
  leaf: (
    <>
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </>
  ),
  arrow: <path d="M5 12h14M12 5l7 7-7 7" />,
  chevron: <path d="m6 9 6 6 6-6" />,
}

/* ── Content ───────────────────────────────────────────────────── */

const FACTS = [
  { icon: P.calendar, label: "When", value: "March 21–26, 2027", note: "Check in Sun, Mar 21 · Pickleball Mon–Fri · Check out Fri, Mar 26" },
  { icon: P.pin, label: "Where", value: "Fort Lauderdale, Florida", note: "Marriott Harbor Beach Resort & Spa" },
  { icon: P.users, label: "The Group", value: "32 Players", note: "Three groups, split by level" },
  { icon: P.award, label: "The Format", value: "Mornings On Court", note: "Then more pickleball or free time, your call" },
]

const INCLUDED = [
  {
    icon: P.tag,
    title: "Discounted Group Nightly Rate",
    body: "An exclusive Breakaway rate at a newly renovated oceanfront resort, with the daily resort fee included.",
  },
  {
    icon: P.award,
    title: "Pro Training On 3 Of 5 Days",
    body: "One hour of coaching from a Breakaway pro, built right into your group's morning session.",
  },
  {
    icon: P.activity,
    title: "Daily Game Play By Level",
    body: "Play two hours each morning with your group. Friday’s session is optional.",
  },
  {
    icon: P.sun,
    title: "Optional Afternoon Court Time",
    body: "Hotel guests can book extra court time up to seven days ahead, subject to availability.",
  },
]

const AMENITIES = [
  "Beach chair",
  "Paddleboard, kayak or surf rental",
  "Fitness classes",
  "Bike rentals",
  "Tennis court time",
  "Beach games",
  "$25 spa credit",
  "Wi-Fi",
]

const SCHEDULE = [
  {
    icon: P.clock,
    time: "8:00 AM – 10:00 AM",
    title: "Intermediate Group",
    body: "16 players, rated 3.0–3.5. Game play, plus 1 hour of pro training from Breakaway on 3 of the 5 days.",
  },
  {
    icon: P.clock,
    time: "10:00 AM – 12:00 PM",
    title: "Intermediate-Advanced & Advanced Groups",
    body: "Two separate groups of 8 players. Game play, plus 1 hour of pro training from Breakaway on 3 of the 5 days.",
  },
  { icon: P.users, time: "After Lunch", title: "Optional Court Time", body: "Hotel guests can book extra court time, subject to availability." },
  { icon: P.sun, time: "Rest Of The Day", title: "Enjoy The Stay", body: "Beach, pool, spa and dinner by the ocean." },
]

const DAYS: { name: string; num: string; optional?: boolean; arrive?: boolean; tag?: string }[] = [
  { name: "Sun", num: "21", arrive: true, tag: "Check in" },
  { name: "Mon", num: "22" },
  { name: "Tue", num: "23" },
  { name: "Wed", num: "24" },
  { name: "Thu", num: "25" },
  { name: "Fri", num: "26", optional: true, tag: "Check out" },
]

const RESORT_FACTS = [
  { icon: P.pin, text: "3030 Holiday Drive, Fort Lauderdale, Florida" },
  { icon: P.plane, text: "4.5 miles from Fort Lauderdale airport (FLL)" },
  { icon: P.bed, text: "Guest rooms newly renovated in 2025" },
  { icon: P.leaf, text: "LEED Gold certified resort" },
]

const GALLERY = [
  { src: "resort-beach", alt: "The resort tower above a wide sandy beach with rows of loungers", caption: "Right on the beach", wide: true },
  { src: "pool", alt: "Pool deck with white umbrellas and loungers", caption: "Pool deck" },
  { src: "terrace", alt: "Oceanfront dining terrace with umbrellas", caption: "Oceanfront dining" },
  { src: "sand-bar", alt: "Thatched-roof Loggerhead Sand Bar on the beach", caption: "Loggerhead Sand Bar" },
  { src: "court-2", alt: "Row of blue pickleball courts", caption: "The courts" },
  { src: "tiki", alt: "Vintage van converted into a tiki bar by the ocean", caption: "Tiki bar" },
  { src: "dining", alt: "Grilled whole fish with bread and white wine", caption: "Resort dining" },
  { src: "beach-bar", alt: "Open-air bar with ocean views", caption: "Beachside bar" },
  { src: "engine-room", alt: "Engine Room bar with copper bar top and stools", caption: "Engine Room bar", wide: true },
  { src: "spa-couples", alt: "Couples massage room at The Spa", caption: "The Spa" },
]

const HOW = [
  {
    icon: P.plane,
    title: "Book Your Own Flight & Transportation",
    body: "Fly into Fort Lauderdale-Hollywood International (FLL), 4.5 miles from the resort. A taxi runs about $20–25 USD each way.",
  },
  {
    icon: P.bed,
    title: "Full Dates, With Or Without A Room",
    body: "Check in Sunday, March 21 and check out Friday, March 26, 5 nights. Staying somewhere else? You can register for the pickleball only. Friday play is optional. Other partial dates depend on us filling your spot.",
  },
  {
    icon: P.users,
    title: "32 Spots, Three Groups By Level",
    body: "16 intermediate, 8 intermediate-advanced and 8 advanced players. Each group plays separately all week, so every game is at your level.",
  },
]

const EMAIL = "hello@breakawaypickleball.ca"

const FAQ: { question: string; answer: string; withEmail?: boolean }[] = [
  {
    question: "What are the trip dates?",
    answer:
      "March 21–26, 2027. Arrive and check in Sunday, March 21. Pickleball runs Monday, March 22 to Friday, March 26, with Friday an optional morning session. Check out Friday, March 26.",
  },
  {
    question: "Can I share a room with another player?",
    answer: "Yes. Two players can split the cost of a double room, subject to hotel availability.",
  },
  {
    question: "How do I know which group is right for me?",
    answer:
      "Intermediate is for players rated 3.0 to 3.5, Intermediate-Advanced is for 3.75 to 4.25, and Advanced is for 4.5 and up.",
  },
  {
    question: "When do I need to register by?",
    answer:
      "Registration is open while spots remain. Register your interest for pricing and a link to sign up. Payment secures your pickleball spot.",
  },
  {
    question: "Can I come for only some of the days?",
    answer:
      "Friday play is optional. For other partial dates, email hello@breakawaypickleball.ca. We can approve them only if we can fill your spot on the days you’ll miss.",
    withEmail: true,
  },
  {
    question: "Can I bring a friend or family member?",
    answer:
      "Yes. You're welcome to bring a spouse, friend or family member to stay in your room.",
  },
  {
    question: "Which airport should I fly into?",
    answer:
      "Fort Lauderdale-Hollywood International (FLL). It's 4.5 miles from the resort, and a taxi runs about $20–25 USD each way. Flights and transportation are booked on your own.",
  },
  {
    question: "What's the cancellation policy?",
    answer:
      "Cancel by January 27, 2027 for a full pickleball refund, including HST. After that, your spot is non-refundable but transferable. Hotel cancellations are handled directly by Marriott. Cancel at least seven days before arrival to avoid charges.",
  },
  {
    question: "Can I stay somewhere else and come just for the pickleball?",
    answer:
      "Yes. You can register for the pickleball only and book your own place to stay. Choose “Staying elsewhere” when you register and you only pay for the pickleball.",
  },
  {
    question: "Can I do my own thing outside of pickleball?",
    answer:
      "Absolutely. Your time off the court is yours. If you're staying at the resort, make the most of the daily resort amenities that come with your room (beach chair, paddleboard or kayak rental, bikes, spa credit and more). Keep playing, socialize with the group, or do whatever you want, whenever you want.",
  },
]

const REGISTER_POINTS = [
  "Discounted group nightly rate",
  "Pro training on 3 of 5 days",
  "Daily game play with your level",
  "Daily resort amenities, and more",
]

function withEmailLink(text: string) {
  const [before, after] = text.split(EMAIL)
  return (
    <>
      {before}
      <a href={`mailto:${EMAIL}`} className={s.strong}>
        {EMAIL}
      </a>
      {after}
    </>
  )
}

/* ── Page ──────────────────────────────────────────────────────── */

export default function FloridaPage() {
  return (
    <main className={s.page}>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Breakaway Florida 2027", path: canonical },
        ])}
      />
      <JsonLd
        data={eventJsonLd({
          name: "Florida Pickleball Getaway 2027 · Breakaway Pickleball",
          description:
            "Five days of pickleball at the Fort Lauderdale Marriott Harbor Beach Resort & Spa. Check in Sunday, March 21, pickleball March 22–26, check out Friday, March 26, 2027. 32 players in three groups by level, with pro training from Breakaway.",
          path: canonical,
          startDate: "2027-03-21",
          endDate: "2027-03-26",
          image: "/florida/hero.jpg",
          locationName: "Fort Lauderdale Marriott Harbor Beach Resort & Spa",
          address: "3030 Holiday Drive, Fort Lauderdale, FL 33316, USA",
        })}
      />
      <JsonLd data={faqJsonLd(FAQ.map(({ question, answer }) => ({ question, answer })))} />

      <section className={s.hero}>
        <img
          src="/florida/hero.jpg"
          alt="Aerial view of the resort pool, palm trees, beach and courts"
          className={s.heroImg}
          fetchPriority="high"
        />
        <div className={s.heroShade} />
        <div className={`${s.container} ${s.heroInner}`}>
          <span className={s.badge}>Just Announced</span>
          <h1 className={s.h1}>Five Days Of Pickleball In Florida</h1>
          <p className={s.heroSub}>
            An oceanfront resort with courts on site. A 32-player group split into three levels. Pro training from Breakaway on
            3 of the 5 days, and the rest is game time.
          </p>
          <div className={s.heroCtas}>
            <a href="#register" className={s.btnLime}>
              Register Your Interest
              <Icon size={18}>{P.arrow}</Icon>
            </a>
            <a href="#schedule" className={s.btnOutline}>
              See The Daily Schedule
            </a>
          </div>
        </div>
      </section>

      <div className={`${s.container} ${s.factsWrap}`}>
        <div className={s.facts}>
          {FACTS.map((f) => (
            <div key={f.label} className={s.fact}>
              <span className={s.factIcon}>
                <Icon>{f.icon}</Icon>
              </span>
              <div className={s.factText}>
                <span className={s.factLabel}>{f.label}</span>
                <span className={s.factValue}>{f.value}</span>
                <span className={s.factNote}>{f.note}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className={s.included}>
        <div className={`${s.container} ${s.includedInner}`}>
          <div className={`${s.stack12} ${s.sectionHead}`}>
            <span className={s.eyebrow}>What&apos;s Included</span>
            <h2 className={s.h2}>Play All Week. Train With A Pro. Stay On The Beach.</h2>
            <p className={s.lead}>Five mornings of pickleball, three days of pro coaching and exclusive hotel rates. Stay with us or join us just for pickleball.</p>
          </div>
          <div className={s.cards4}>
            {INCLUDED.map((c) => (
              <div key={c.title} className={s.card}>
                <span className={s.cardIcon}>
                  <Icon size={26}>{c.icon}</Icon>
                </span>
                <h3 className={s.cardTitle}>{c.title}</h3>
                <p className={s.cardBody}>{c.body}</p>
              </div>
            ))}
          </div>
          <div className={s.amenities}>
            <h3 className={s.amenitiesTitle}>Also included with your room, every day</h3>
            <ul className={s.chips}>
              {AMENITIES.map((a) => (
                <li key={a} className={s.chip}>
                  <Icon size={16} stroke="#568220" width={2.5}>
                    {P.check}
                  </Icon>
                  {a}
                </li>
              ))}
              <li className={s.chipMore}>and more</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="schedule" className={`${s.schedule} ${s.anchor}`}>
        <div className={`${s.container} ${s.scheduleInner}`}>
          <figure className={s.scheduleFigure}>
            <img
              src="/florida/court-1.jpg"
              alt="Blue pickleball courts on the resort grounds"
              className={s.coverImg}
              loading="lazy"
            />
            <figcaption className={s.caption}>New Courts at Marriott Harbor</figcaption>
          </figure>
          <div className={s.scheduleBody}>
            <div className={s.stack12}>
              <span className={s.eyebrow}>A Day In Florida</span>
              <h2 className={s.h2}>Sample Daily Schedule</h2>
              <p className={s.lead}>Mornings on court with your group. Afternoons are yours.</p>
            </div>
            <ol className={s.timeline}>
              {SCHEDULE.map((step, i) => (
                <li key={step.title} className={s.step}>
                  <div className={s.stepRail}>
                    <span className={s.stepIcon}>
                      <Icon size={18}>{step.icon}</Icon>
                    </span>
                    {i < SCHEDULE.length - 1 && <span className={s.stepLine} />}
                  </div>
                  <div className={s.stepText}>
                    <span className={s.stepTime}>{step.time}</span>
                    <span className={s.stepTitle}>{step.title}</span>
                    <span className={s.stepBody}>{step.body}</span>
                  </div>
                </li>
              ))}
            </ol>
            <div className={s.stack12}>
              <ul className={s.days} aria-label="Your week, March 21 to 26">
                {DAYS.map((d) => (
                  <li key={d.name} className={d.arrive ? `${s.day} ${s.dayArrive}` : d.optional ? `${s.day} ${s.dayOptional}` : s.day}>
                    <span className={s.dayName}>{d.name}</span>
                    <span className={s.dayNum}>{d.num}</span>
                    {d.tag && <span className={s.dayTag}>{d.tag}</span>}
                  </li>
                ))}
              </ul>
              <p className={s.daysNote}>
                Arrive and check in Sunday, March 21. Play Monday to Thursday, plus optional morning play on Friday, March
                26 before you check out. Pro training on 3 days, games every day.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={s.resort}>
        <div className={`${s.container} ${s.resortInner}`}>
          <div className={s.resortHead}>
            <div className={`${s.stack12} ${s.resortIntro}`}>
              <span className={s.eyebrow}>Where You&apos;ll Stay</span>
              <h2 className={s.h2}>Fort Lauderdale Marriott Harbor Beach Resort &amp; Spa</h2>
              <p className={s.lead}>
                Right on the beach in Fort Lauderdale, with rooms and spaces newly renovated in 2025. Courts, pool, spa
                and beach bars are all on property, so once you land, you&apos;re set.
              </p>
            </div>
            <ul className={s.resortFacts}>
              {RESORT_FACTS.map((f) => (
                <li key={f.text} className={s.resortFact}>
                  <Icon stroke="#124A7A">{f.icon}</Icon>
                  {f.text}
                </li>
              ))}
            </ul>
          </div>
          <div className={s.gallery}>
            {GALLERY.map((g) => (
              <figure key={g.src} className={`${s.shot} ${g.wide ? s.shotWide : ""}`}>
                <img src={`/florida/${g.src}.jpg`} alt={g.alt} loading="lazy" />
                <figcaption className={s.caption}>{g.caption}</figcaption>
              </figure>
            ))}
          </div>
          <ResortMap />
        </div>
      </section>

      <section className={s.how}>
        <div className={`${s.container} ${s.howInner}`}>
          <div className={s.stack12}>
            <span className={s.eyebrow}>Good To Know</span>
            <h2 className={s.h2}>How The Trip Works</h2>
          </div>
          <div className={s.cards3}>
            {HOW.map((c) => (
              <div key={c.title} className={s.howCard}>
                <Icon size={28} stroke="#124A7A">
                  {c.icon}
                </Icon>
                <h3 className={s.howTitle}>{c.title}</h3>
                <p className={s.howBody}>{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className={`${s.faq} ${s.anchor}`}>
        <div className={`${s.container} ${s.faqInner}`}>
          <div className={`${s.stack12} ${s.faqIntro}`}>
            <span className={s.eyebrow}>FAQ</span>
            <h2 className={s.h2}>Questions, Answered</h2>
            <p className={s.lead}>
              Anything else on your mind? Email us at{" "}
              <a href={`mailto:${EMAIL}`} className={s.strong}>
                {EMAIL}
              </a>
              .
            </p>
          </div>
          <div className={s.faqList}>
            {FAQ.map((q) => (
              <details key={q.question} className={s.faqItem}>
                <summary className={s.faqQ}>
                  {q.question}
                  <Icon className={s.faqChev}>{P.chevron}</Icon>
                </summary>
                <p className={s.faqA}>{q.withEmail ? withEmailLink(q.answer) : q.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="register" className={`${s.register} ${s.anchor}`}>
        <div className={`${s.container} ${s.registerInner}`}>
          <div className={s.registerPitch}>
            <span className={s.registerEyebrow}>Breakaway Florida · March 21–26, 2027</span>
            <h2 className={s.registerTitle}>Register Your Interest, Get Pricing</h2>
            <p className={s.registerLead}>
              Pick your level and we&apos;ll send pricing and next steps. 32 spots, and we expect them to go quickly.
            </p>
            <ul className={s.registerList}>
              {REGISTER_POINTS.map((point) => (
                <li key={point} className={s.registerItem}>
                  <Icon stroke="#90D123" width={2.5}>
                    {P.check}
                  </Icon>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div className={s.formCard}>
            <InterestForm />
          </div>
        </div>
      </section>
    </main>
  )
}
