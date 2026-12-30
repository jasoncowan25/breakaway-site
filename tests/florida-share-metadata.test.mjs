import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"
import { FLORIDA_REGISTRATION_SHARE_METADATA } from "../app/florida/register/share-metadata.ts"

test("Florida registration shares the existing resort hero and trip title, not homepage defaults", () => {
  const { openGraph, twitter } = FLORIDA_REGISTRATION_SHARE_METADATA
  assert.match(openGraph.title, /Breakaway Florida/)
  assert.equal(openGraph.url, "/florida/register")
  assert.equal(openGraph.images[0].url, "/florida/hero.jpg")
  assert.equal(twitter.images[0].url, "/florida/hero.jpg")
  assert.ok(readFileSync(new URL("../public/florida/hero.jpg", import.meta.url)).length > 0)
})
