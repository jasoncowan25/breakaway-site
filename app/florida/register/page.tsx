import type { Metadata } from "next"

import { REGISTRATION_CLOSES_AT } from "./pricing"
import { FLORIDA_REGISTRATION_SHARE_METADATA } from "./share-metadata"
import { RegistrationForm } from "./registration-form"
import "@/styles/tokens.css"
import "@/styles/checkout.css"
import "@/styles/checkout-integration.css"

/*
 * Private registration page, laid out like the camp checkout.
 * Shared by link with select players: not linked from /florida or anywhere
 * else on the site, kept out of the sitemap, and marked noindex. The sales
 * story lives on /florida; this page is prices, policies and the form.
 */
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Register | Breakaway Florida 2027",
  description: "Registration for Breakaway Florida 2027, March 21–26, 2027 in Fort Lauderdale (check in March 21, pickleball March 22–26).",
  ...FLORIDA_REGISTRATION_SHARE_METADATA,
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
}

export default function FloridaRegisterPage() {
  return <RegistrationForm closed={Date.now() >= REGISTRATION_CLOSES_AT} />
}
