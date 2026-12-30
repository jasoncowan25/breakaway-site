import type { Metadata } from "next"

const title = "Breakaway Florida · March 21–26, 2027"
const description = "Register for five days of pickleball at the oceanfront Marriott Harbor Beach Resort & Spa in Fort Lauderdale."
const image = {
  url: "/florida/hero.jpg",
  width: 1104,
  height: 652,
  alt: "Aerial view of the resort pool, palm trees, beach and courts",
}

export const FLORIDA_REGISTRATION_SHARE_METADATA = {
  openGraph: {
    title,
    description,
    url: "/florida/register",
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [image],
  },
} satisfies Metadata
