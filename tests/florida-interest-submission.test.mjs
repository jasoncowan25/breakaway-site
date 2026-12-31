import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"

const source = readFileSync(new URL("../app/florida/interest-form.tsx", import.meta.url), "utf8")
const handler = source.slice(source.indexOf("async function onSubmit("), source.indexOf("  if (done) {"))

test("Florida interest never shows success before the server confirms the submission", () => {
  const requestIndex = handler.indexOf('await fetch("/api/trip-interest"')
  const confirmedIndex = handler.indexOf('if (!res.ok || !data?.ok) throw')
  const successIndex = handler.indexOf("setDone(")
  assert.ok(requestIndex >= 0 && confirmedIndex > requestIndex, "the request and positive server response must be checked")
  assert.ok(successIndex > confirmedIndex, "no success UI before positive server confirmation, including the anti-spam branch")
  assert.equal((handler.match(/setDone\(/g) ?? []).length, 1, "there must be exactly one success path")
})
