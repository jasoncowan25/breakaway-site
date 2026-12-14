import type { Metadata } from "next"
import { Suspense } from "react"

import { ConfirmedClient } from "./confirmed-client"
import "@/styles/tokens.css"
import "@/styles/checkout.css"
import "@/styles/checkout-integration.css"

export const metadata: Metadata = {
  title: "You're Registered | Breakaway Florida 2027",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
}

export default function FloridaRegisterConfirmedPage() {
  return (
    <div className="co-scope">
      <div className="backdrop bg-clean" style={{ justifyContent: "center" }}>
        <div className="shell view">
          <div className="success-wrap">
            <Suspense fallback={null}>
              <ConfirmedClient />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}
