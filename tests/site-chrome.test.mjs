import assert from "node:assert/strict"
import test from "node:test"

import { shouldRenderSiteChrome, shouldShowFooterCampAlerts } from "../lib/site-chrome.ts"

test("shows shared chrome on marketing and legal pages", () => {
  for (const path of [
    "/",
    "/pickleball-camps",
    "/pickleball-camps/kids-weekly-pickleball-camp-toronto",
    "/pickleball-camps/muskoka/recap",
    "/pickleball-coaches",
    "/privacy-policy",
    "/terms",
  ]) {
    assert.equal(shouldRenderSiteChrome(path), true, path)
  }
})

test("keeps focused and internal routes chromeless", () => {
  for (const path of [
    "/checkout/example",
    "/checkout/confirmation",
    "/florida/register",
    "/florida/register/confirmed",
    "/waiver",
    "/waiver-sign/token",
    "/waiver-u18/token",
    "/preferences",
    "/thank-you",
    "/countdown",
    "/countdown-b",
    "/design-system/cards",
  ]) {
    assert.equal(shouldRenderSiteChrome(path), false, path)
  }
})

test("matches chromeless prefixes only at complete route boundaries", () => {
  for (const path of ["/checkout-guide", "/waivers", "/countdown-builder", "/design-systems", "/florida", "/florida/registered"]) {
    assert.equal(shouldRenderSiteChrome(path), true, path)
  }
})

test("hides the footer camp-alert signup on the Florida trip page only", () => {
  assert.equal(shouldShowFooterCampAlerts("/florida"), false)
  assert.equal(shouldShowFooterCampAlerts("/florida/faq"), false)
  for (const path of ["/", "/pickleball-camps", "/pickleball-lessons", "/floridaish"]) {
    assert.equal(shouldShowFooterCampAlerts(path), true, path)
  }
})
