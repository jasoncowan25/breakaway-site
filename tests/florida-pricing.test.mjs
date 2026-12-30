import test from "node:test"
import assert from "node:assert/strict"
import { FEE_CENTS, HST_CENTS, TOTAL_TODAY_CENTS, REGISTRATION_CLOSES_AT, ROOM_RATE_CENTS, DOUBLE_ROOM_RATE_CENTS, BLOCK_RATE_CENTS, SHARED_RATE_CENTS, DOUBLE_BLOCK_RATE_CENTS, hotelEstimate, SHARED_PER_PERSON_CENTS } from "../app/florida/register/pricing.ts"

test("Florida's price is $750 CAD plus $97.50 HST", () => {
  assert.equal(FEE_CENTS, 75000)
  assert.equal(HST_CENTS, 9750)
  assert.equal(TOTAL_TODAY_CENTS, 84750)
})

test("Florida regular registration remains open past early bird until check-in day", () => {
  assert.ok(Date.parse("2026-12-28T05:00:00Z") < REGISTRATION_CLOSES_AT)
  assert.ok(Date.parse("2027-01-28T05:00:00Z") < REGISTRATION_CLOSES_AT)
  assert.equal(REGISTRATION_CLOSES_AT, Date.parse("2027-03-21T04:00:00Z"))
})

test("Harbor Beach own and double rooms use separate quoted rates plus the resort fee", () => {
  assert.equal(ROOM_RATE_CENTS, 39900)
  assert.equal(DOUBLE_ROOM_RATE_CENTS, 41900)
  assert.equal(BLOCK_RATE_CENTS, 229000)
  assert.equal(DOUBLE_BLOCK_RATE_CENTS, 239000)
  assert.equal(SHARED_RATE_CENTS, 119500)
  assert.equal(hotelEstimate(5, "double").roomCents, 209500)
  assert.equal(hotelEstimate(5, "double").resortFeeCents, 29500)
  assert.equal(hotelEstimate(5, "double").taxCents, 31668)
  assert.equal(SHARED_PER_PERSON_CENTS, 135334)
})
