import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Palmtree } from "lucide-react"
import { cn } from "@/lib/utils"

/** Two-column home page card for the Florida Pickleball Getaway, styled like MuskokaHubCard. */
export function FloridaHubCard({ className }: { className?: string }) {
  return (
    <Link
      href="/florida"
      className={cn(
        "group relative overflow-hidden rounded-lg bg-card border border-border shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col",
        className,
      )}
    >
      <div className="relative h-48 lg:h-auto lg:min-h-48 lg:flex-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/florida/hero.jpg"
          alt="Aerial view of the resort pool, palm trees, beach and courts"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover saturate-[1.15] contrast-[1.05] brightness-[1.02]"
        />
        <div className="absolute top-3 left-3 flex flex-col items-start gap-2">
          <Badge className="bg-accent text-accent-foreground hover:bg-accent">Just Announced</Badge>
          <Badge className="bg-primary text-primary-foreground hover:bg-primary flex items-center gap-1">
            <Palmtree className="h-3 w-3" />
            Destination
          </Badge>
        </div>
      </div>

      <div className="flex-1 lg:flex-none p-5 md:p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-xl md:text-2xl font-bold text-primary mb-2">Florida Pickleball Getaway</h3>
          <p className="text-muted-foreground text-sm mb-4">
            Five days of pickleball at the Marriott Harbor Beach Resort in Fort Lauderdale
          </p>
          <p className="text-xs text-muted-foreground">
            Mar 21–26, 2027 · Check in Sun, Mar 21 · Pickleball Mar 22–26
          </p>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <span className="text-xl font-bold text-primary">Request Pricing</span>
          <Button className="bg-accent text-accent-foreground hover:bg-accent/90 group-hover:bg-accent/90">
            Learn More <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </Link>
  )
}
