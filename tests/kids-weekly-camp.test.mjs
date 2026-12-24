import assert from "node:assert/strict"
import test from "node:test"

import {
  KIDS_WEEKLY_DEFAULT_CARD_IMAGE,
  KIDS_WEEKLY_DEFAULT_HERO_IMAGE,
  KIDS_WEEKLY_DEFAULT_PROGRAM,
  KIDS_WEEKLY_LANDING_PATH,
  KIDS_WEEKLY_PROGRAM_KEYS,
  KIDS_WEEKLY_PROGRAMS,
  isClosedKidsWeeklyRegistrationSlug,
  buildKidsWeeklyProgram,
  skippedWeeks,
  canRenderKidsWeeklyLanding,
  kidsWeeklyLandingPathForCamp,
  kidsWeeklyCardImage,
  kidsWeeklyHeroImage,
  kidsWeeklyProgramCamps,
  kidsWeeklyProgramKey,
  publicCampImageUrl,
  shouldListKidsWeeklyCampAsStandalone,
} from "../lib/kids-weekly-camp.ts"

// Jan 4 2027 is a Monday; the real run skips Feb 15 (Family Day) and Mar 15 (March Break).
const MONDAYS = [
  "2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25", "2027-02-01", "2027-02-08", "2027-02-22",
  "2027-03-01", "2027-03-08", "2027-03-22", "2027-03-29", "2027-04-05", "2027-04-12", "2027-04-19",
]
const TUESDAYS = [
  "2027-01-05", "2027-01-12", "2027-01-19", "2027-01-26", "2027-02-02", "2027-02-09", "2027-02-16",
  "2027-02-23", "2027-03-02", "2027-03-09", "2027-03-23", "2027-03-30", "2027-04-06",
]

function camp(overrides = {}) {
  return {
    id: "camp-1",
    slug: KIDS_WEEKLY_PROGRAMS.jarMon.slug,
    title: "Kids Weekly Pickleball Camp",
    fullLabel: "Kids Weekly Pickleball Camp",
    startDate: "2027-01-04",
    endDate: "2027-04-19",
    basePriceCents: 56000,
    capacity: 30,
    registeredCount: 3,
    spotsLeft: 27,
    isSoldOut: false,
    sessionLabel: "6:00 PM – 7:00 PM",
    sessionDates: MONDAYS,
    publicVisibility: "published",
    childrenEligible: true,
    ...overrides,
  }
}

test("lists the two open winter nights in weekday order with Mondays selected by default", () => {
  assert.deepEqual(KIDS_WEEKLY_PROGRAM_KEYS, ["jarMon", "jarThu"])
  assert.equal(KIDS_WEEKLY_DEFAULT_PROGRAM, "jarMon")
})

test("builds the Monday card at The JAR from its 14 live sessions", () => {
  const program = buildKidsWeeklyProgram("jarMon", camp())

  assert.equal(program.checkoutHref, "/checkout/toronto-kids-weekly-pickleball-camp-jan-4-2027")
  assert.equal(program.priceLabel, "$560 CAD")
  assert.equal(program.spotsLabel, "Capacity: 30")
  assert.equal(program.capacity, 30)
  assert.equal(program.sessionsLabel, "14 one-hour sessions")
  assert.equal(program.eyebrow, "Mondays · 14 Weeks")
  assert.equal(program.day, "Mondays")
  assert.equal(program.venue, "The JAR Pickleball Club")
  assert.equal(program.city, "Toronto, ON")
  assert.equal(program.durationBadge, "1-hour sessions")
  assert.equal(program.ctaLabel, "Book Mondays")
  assert.equal(program.ctaDisabled, false)
  assert.equal(program.whoFor, "All levels, from complete beginners to experienced players")
})

test("retains legacy Tuesday data without allowing sales", () => {
  const program = buildKidsWeeklyProgram("picklrTue", camp({
    slug: KIDS_WEEKLY_PROGRAMS.picklrTue.slug,
    basePriceCents: 52000,
    sessionLabel: "16:00 - 17:00",
    sessionDates: TUESDAYS,
  }))

  assert.equal(program.checkoutHref, "/checkout/etobicoke-kids-weekly-pickleball-camp-jan-5-2027")
  assert.equal(program.priceLabel, "$520 CAD")
  assert.equal(program.badge, "New Location")
  assert.equal(program.eyebrow, "Tuesdays · 13 Weeks")
  assert.equal(program.venue, "The Picklr Toronto West")
  assert.equal(program.city, "Etobicoke, ON")
  assert.equal(program.dateLabel, "January 5 – April 6, 2027")
  assert.equal(program.ctaLabel, "Registration closed")
  assert.equal(program.ctaDisabled, true)
  assert.equal(isClosedKidsWeeklyRegistrationSlug(KIDS_WEEKLY_PROGRAMS.picklrTue.slug), true)
  assert.equal(isClosedKidsWeeklyRegistrationSlug(KIDS_WEEKLY_PROGRAMS.jarMon.slug), false)
  assert.equal(isClosedKidsWeeklyRegistrationSlug(KIDS_WEEKLY_PROGRAMS.jarThu.slug), false)
  assert.equal(program.skippedLabel, "Mar 16")
  assert.ok(program.includes.includes("No class Mar 16"))
})

test("lists the weeks a run skips", () => {
  assert.deepEqual(skippedWeeks(MONDAYS), ["2027-02-15", "2027-03-15"])
  assert.deepEqual(skippedWeeks(["2027-01-07", "2027-01-14"]), [])
  assert.equal(buildKidsWeeklyProgram("jarMon", camp()).skippedLabel, "Feb 15 · Mar 15")
})

test("falls back to the configured weekday when the camp is missing", () => {
  const program = buildKidsWeeklyProgram("jarMon", null)
  assert.equal(program.day, "Mondays")
  assert.equal(program.eyebrow, "Mondays")
  assert.equal(program.ctaLabel, "Registration unavailable")
  assert.equal(program.ctaDisabled, true)
})

test("disables only the missing or sold-out program", () => {
  assert.equal(buildKidsWeeklyProgram("jarThu", null).ctaDisabled, true)
  assert.equal(buildKidsWeeklyProgram("jarMon", camp({ spotsLeft: 0, isSoldOut: true })).ctaLabel, "Sold out")
})

test("the public route requires at least one published child camp unless previewing", () => {
  assert.equal(canRenderKidsWeeklyLanding([null, camp(), null], false), true)
  assert.equal(canRenderKidsWeeklyLanding([null, camp({ publicVisibility: "unpublished" }), null], false), false)
  assert.equal(canRenderKidsWeeklyLanding([null, camp({ publicVisibility: "unpublished" }), null], true), true)
  assert.equal(canRenderKidsWeeklyLanding([null, null, null], true), false)
})

test("routes each current weekly camp to its selected program on the shared landing page", () => {
  for (const key of KIDS_WEEKLY_PROGRAM_KEYS) {
    assert.equal(kidsWeeklyLandingPathForCamp(KIDS_WEEKLY_PROGRAMS[key].slug), `${KIDS_WEEKLY_LANDING_PATH}?program=${key}`)
  }
  assert.equal(kidsWeeklyLandingPathForCamp(KIDS_WEEKLY_PROGRAMS.picklrTue.slug), KIDS_WEEKLY_LANDING_PATH)
  assert.equal(kidsWeeklyLandingPathForCamp("toronto-kids-weekly-experienced-sep-7-2026"), KIDS_WEEKLY_LANDING_PATH)
  assert.equal(kidsWeeklyLandingPathForCamp("toronto-intermediate-intensive"), null)
})

test("unknown or missing program selections safely use Monday", () => {
  for (const key of KIDS_WEEKLY_PROGRAM_KEYS) assert.equal(kidsWeeklyProgramKey(key), key)
  for (const value of [null, undefined, "", "unknown", "__proto__", "picklrTue"]) {
    assert.equal(kidsWeeklyProgramKey(value), KIDS_WEEKLY_DEFAULT_PROGRAM)
  }
})

test("capacity labels do not misrepresent remaining seats and do not change sold-out behavior", () => {
  const available = buildKidsWeeklyProgram("jarMon", camp({ capacity: 24, spotsLeft: 2 }))
  assert.equal(available.spotsLabel, "Capacity: 24")
  assert.equal(available.ctaDisabled, false)
  for (const overrides of [{ spotsLeft: 0 }, { isSoldOut: true }]) {
    const soldOut = buildKidsWeeklyProgram("jarMon", camp(overrides))
    assert.equal(soldOut.capacity, 30)
    assert.equal(soldOut.spotsLabel, "Sold out")
    assert.equal(soldOut.ctaDisabled, true)
  }
  const missing = buildKidsWeeklyProgram("jarMon", null)
  assert.equal(missing.ctaDisabled, true)
})

test("venue directions come from the camp's facility record, with no guessed fallback", () => {
  const facility = { name: "The Picklr Toronto West", city: "Etobicoke", address: "70 Carson St" }
  const program = buildKidsWeeklyProgram("picklrTue", camp({ facility }))
  assert.equal(program.address, facility.address)
  assert.equal(new URL(program.directionsUrl).searchParams.get("destination"), "The Picklr Toronto West, 70 Carson St, Etobicoke")
  for (const facility of [null, { name: "The JAR", address: "  " }]) {
    const program = buildKidsWeeklyProgram("jarMon", camp({ facility }))
    assert.equal(program.address, null)
    assert.equal(program.directionsUrl, null)
  }
})

test("keeps weekly child camps out of standalone camp listings", () => {
  for (const key of KIDS_WEEKLY_PROGRAM_KEYS) {
    assert.equal(shouldListKidsWeeklyCampAsStandalone(KIDS_WEEKLY_PROGRAMS[key].slug), false)
  }
  assert.equal(shouldListKidsWeeklyCampAsStandalone(KIDS_WEEKLY_PROGRAMS.picklrTue.slug), false)
  assert.equal(shouldListKidsWeeklyCampAsStandalone("toronto-intermediate-intensive"), true)
})

// Every Winter 2027 program was launched with this stock photo URL.
const STOCK = "https://breakawaypickleball.ca/images/kids-weekly/kids-camp-group.png"
const UPLOADED = "https://xcpghjxxcfzobdjzjstu.supabase.co/storage/v1/object/public/camp-photos/abc.jpg"
const OTHER = "https://xcpghjxxcfzobdjzjstu.supabase.co/storage/v1/object/public/camp-photos/def.jpg"

test("admin camp image URLs become servable site URLs", () => {
  assert.equal(publicCampImageUrl(null), null)
  assert.equal(publicCampImageUrl("   "), null)
  assert.equal(publicCampImageUrl(UPLOADED), UPLOADED)
  assert.equal(publicCampImageUrl(STOCK), KIDS_WEEKLY_DEFAULT_HERO_IMAGE)
  assert.equal(publicCampImageUrl("https://www.breakawaypickleball.ca/jar3.png"), "/jar3.png")
  assert.equal(publicCampImageUrl("/facilities/jar1.jpg"), "/jar1.jpg")
  assert.equal(publicCampImageUrl("/facilities/muskoka-path.jpg"), "/muskoka-photos/muskoka-path.jpg")
})

test("kids weekly hero keeps the stock photo until admin picks one", () => {
  assert.equal(kidsWeeklyHeroImage([]), KIDS_WEEKLY_DEFAULT_HERO_IMAGE)
  assert.equal(kidsWeeklyHeroImage([null, null, null]), KIDS_WEEKLY_DEFAULT_HERO_IMAGE)
  assert.equal(
    kidsWeeklyHeroImage([{ heroImageUrl: STOCK, thumbnailImageUrl: STOCK }]),
    KIDS_WEEKLY_DEFAULT_HERO_IMAGE,
  )
})

test("a hero photo picked on any program shows on the shared kids weekly page", () => {
  // Changed on the Thursday camp only; Monday and Tuesday still hold the stock photo.
  const camps = [
    { heroImageUrl: STOCK, thumbnailImageUrl: STOCK },
    { heroImageUrl: STOCK, thumbnailImageUrl: STOCK },
    { heroImageUrl: UPLOADED, thumbnailImageUrl: STOCK },
  ]
  assert.equal(kidsWeeklyHeroImage(camps), UPLOADED)
  // The listing card follows the hero when no separate thumbnail was picked.
  assert.equal(kidsWeeklyCardImage(camps), UPLOADED)
})

test("the kids weekly card prefers the admin thumbnail over the hero", () => {
  const camps = [{ heroImageUrl: UPLOADED, thumbnailImageUrl: OTHER }]
  assert.equal(kidsWeeklyHeroImage(camps), UPLOADED)
  assert.equal(kidsWeeklyCardImage(camps), OTHER)
  assert.equal(kidsWeeklyCardImage([{ heroImageUrl: STOCK, thumbnailImageUrl: STOCK }]), KIDS_WEEKLY_DEFAULT_CARD_IMAGE)
  // Older API responses without the image fields keep the stock photos.
  assert.equal(kidsWeeklyCardImage([camp()]), KIDS_WEEKLY_DEFAULT_CARD_IMAGE)
  assert.equal(kidsWeeklyHeroImage([camp()]), KIDS_WEEKLY_DEFAULT_HERO_IMAGE)
})

test("program camps are picked out of the full camp list in landing order", () => {
  const thursday = { slug: KIDS_WEEKLY_PROGRAMS.jarThu.slug }
  const monday = { slug: KIDS_WEEKLY_PROGRAMS.jarMon.slug }
  assert.deepEqual(
    kidsWeeklyProgramCamps([thursday, { slug: "toronto-intermediate-intensive" }, monday]),
    [monday, thursday],
  )
})
