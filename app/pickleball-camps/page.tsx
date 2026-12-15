import { getRecaps, recapCard } from "@/lib/recaps/get"
import { Metadata } from "next"
import { JsonLd } from "@/components/JsonLd"
import CampsPageClient from "./camps-page-client"
import { todayIsoInToronto } from "@/lib/upcoming-camps"
import { getPublishedPublicCampCards, type PublicCampCard } from "@/lib/public-camps"
import { getUpcomingMuskokaCamps } from "@/lib/public-muskoka-camps"
import { defaultOpenGraphImage, itemListJsonLd } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Upcoming Pickleball Camps & Kids Programs | Breakaway",
  description: "Find upcoming adult pickleball camps and kids programs in Toronto, the GTA, Muskoka and Florida. Compare dates, locations and skill levels with Breakaway.",
  alternates: {
    canonical: "/pickleball-camps",
  },
  openGraph: {
    title: "Upcoming Pickleball Camps & Kids Programs | Breakaway",
    description: "Explore upcoming adult camps and kids programs in Toronto, the GTA, Muskoka and Florida.",
    images: defaultOpenGraphImage,
    url: "/pickleball-camps",
  },
}

export const dynamic = "force-dynamic"

// The homepage and navigation already feature the getaway separately.
const florida: PublicCampCard = {
  id: "florida-2027",
  title: "Florida Pickleball Getaway",
  date: "March 21–26, 2027",
  sortDate: "2027-03-21",
  endDate: "2027-03-26",
  location: "Marriott Harbor Beach, Fort Lauderdale",
  locationFilter: "Florida",
  format: "Camp",
  skillLevel: "3.0, 3.5, 4.0+",
  price: "Request Pricing",
  image: "/florida/hero.jpg",
  badges: [{ text: "Destination", variant: "accent" }, { text: "3.0–4.5+", variant: "default" }],
  coach: "",
  link: "/florida",
  imageEnhanced: true,
  soldOut: false,
  buttonText: "Learn More",
}

export default async function CampsPage() {
  const [publishedCampCards, upcomingMuskokaCamps, recaps] = await Promise.all([
    getPublishedPublicCampCards(),
    getUpcomingMuskokaCamps(),
    getRecaps(),
  ])

  const upcoming = florida.endDate >= todayIsoInToronto() && !publishedCampCards.some(camp => camp.link === florida.link)
    ? [...publishedCampCards, florida].sort((a, b) => a.sortDate.localeCompare(b.sortDate))
    : publishedCampCards

  return (
    <>
      <JsonLd data={itemListJsonLd(upcoming)} />
      <CampsPageClient
        publishedCampCards={upcoming}
        recapCards={recaps.map(recapCard)}
        muskokaCamps={upcomingMuskokaCamps}
      />
    </>
  )
}
