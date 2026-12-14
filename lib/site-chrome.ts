const CHROMELESS_ROUTE_PREFIXES = [
  "/checkout",
  // The private Florida trip registration uses the camp checkout layout.
  "/florida/register",
  "/waiver",
  "/waiver-sign",
  "/waiver-u18",
  "/preferences",
  "/thank-you",
  "/countdown",
  "/countdown-b",
  "/design-system",
] as const

// Pages that keep the footer but drop its "Get notified when a camp goes live"
// signup, so visitors don't join the camp list by mistake (e.g. the Florida
// trip has its own registration form).
const NO_CAMP_ALERT_ROUTE_PREFIXES = ["/florida"] as const

function matchesRoutePrefix(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

export function shouldRenderSiteChrome(pathname: string) {
  return !CHROMELESS_ROUTE_PREFIXES.some((prefix) => matchesRoutePrefix(pathname, prefix))
}

export function shouldShowFooterCampAlerts(pathname: string) {
  return !NO_CAMP_ALERT_ROUTE_PREFIXES.some((prefix) => matchesRoutePrefix(pathname, prefix))
}
