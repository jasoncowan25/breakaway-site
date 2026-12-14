import type { Metadata } from "next"
import { Suspense } from "react"

import s from "../../florida.module.css"
import r from "../register.module.css"
import { ConfirmedClient } from "./confirmed-client"

export const metadata: Metadata = {
  title: "You're Registered | Breakaway Florida 2027",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
}

export default function FloridaRegisterConfirmedPage() {
  return (
    <main className={`${s.page} ${r.page}`}>
      <section className={r.confirmSection}>
        <div className={s.container}>
          <Suspense fallback={null}>
            <ConfirmedClient />
          </Suspense>
        </div>
      </section>
    </main>
  )
}
