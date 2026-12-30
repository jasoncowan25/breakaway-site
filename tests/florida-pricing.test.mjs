import test from "node:test"
import assert from "node:assert/strict"
import { FEE_CENTS, HST_CENTS, TOTAL_TODAY_CENTS, REGISTRATION_CLOSES_AT } from "../app/florida/register/pricing.ts"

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
