import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

import { totalSpotsLabel } from "../lib/spots-label.ts"

test("the spots badge reads the total capacity", () => {
  assert.equal(totalSpotsLabel(16), "Only 16 spots")
  assert.equal(totalSpotsLabel(1), "Only 1 spot")
})

test("no badge when capacity is missing or zero", () => {
  assert.equal(totalSpotsLabel(null), undefined)
  assert.equal(totalSpotsLabel(undefined), undefined)
  assert.equal(totalSpotsLabel(0), undefined)
})

// Standard: "Only X spots" is the total capacity, never the spots left.
// DB-driven cards once passed capacity - registered ("Only 9 spots" on a 16-player camp).
test("camp cards are built from capacity, never from spots left", () => {
  const source = readFileSync(new URL("../lib/public-camps.ts", import.meta.url), "utf8")
  const totalSpotsLines = source.split("\n").filter((line) => /\btotalSpots:/.test(line))
  assert.ok(totalSpotsLines.length >= 2, "both card builders set totalSpots")
  for (const line of totalSpotsLines) {
    assert.match(line, /capacity/, line)
    assert.doesNotMatch(line, /spotsLeft|remaining|registered/i, line)
  }
  assert.doesNotMatch(source, /\bspotsRemaining:/, "cards no longer carry a spots-left count")
})

test("CampCard only knows the total, not a spots-left prop", () => {
  const source = readFileSync(new URL("../components/CampCard.tsx", import.meta.url), "utf8")
  assert.doesNotMatch(source, /spotsRemaining|spotsLeft|availabilityLabel/)
  assert.match(source, /totalSpotsLabel\(totalSpots\)/)
})
