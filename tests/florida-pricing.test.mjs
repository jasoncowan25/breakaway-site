import test from "node:test"
import assert from "node:assert/strict"
import { FEE_CENTS, HST_CENTS, TOTAL_TODAY_CENTS } from "../app/florida/register/pricing.ts"

test("Florida's price is $750 CAD plus $97.50 HST", () => {
  assert.equal(FEE_CENTS, 75000)
  assert.equal(HST_CENTS, 9750)
  assert.equal(TOTAL_TODAY_CENTS, 84750)
})
