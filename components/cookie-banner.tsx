"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/lib/i18n/context"
import {
  CONSENT_OPEN_EVENT,
  onConsentChange,
  openConsentSettings,
  readConsent,
  writeConsent,
  type Consent,
} from "@/lib/millibar-consent"
import { GA_ID, LEGACY_CONSENT_KEY } from "@/components/google-analytics"

/** Asks once for all *.millibar.io sites; the choice is kept in the shared `mbar_consent` cookie. */
export function CookieBanner() {
  const { t } = useI18n()
  const [showBanner, setShowBanner] = useState(false)

  useEffect(() => {
    if (!readConsent(LEGACY_CONSENT_KEY)) setShowBanner(true)
    const onOpen = () => setShowBanner(true)
    window.addEventListener(CONSENT_OPEN_EVENT, onOpen)
    const stop = onConsentChange((value) => setShowBanner(value === null))
    return () => {
      window.removeEventListener(CONSENT_OPEN_EVENT, onOpen)
      stop()
    }
  }, [])

  const choose = (value: Consent) => {
    writeConsent(value, [GA_ID])
    setShowBanner(false)
  }

  if (!showBanner) return null

  return (
    <div
      role="region"
      aria-label={t.cookies.settings}
      className="consent-banner fixed bottom-0 left-0 right-0 z-50 p-4 bg-card border-t border-border shadow-lg"
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground text-center sm:text-left">
          {t.cookies.text}{" "}
          <Link href="https://millibar.io/privacy" className="font-medium text-foreground underline underline-offset-4">
            {t.cookies.privacy}
          </Link>
        </p>
        <div className="flex gap-3 shrink-0">
          <Button variant="outline" size="sm" onClick={() => choose("declined")}>
            {t.cookies.decline}
          </Button>
          <Button size="sm" onClick={() => choose("accepted")}>
            {t.cookies.accept}
          </Button>
        </div>
      </div>
    </div>
  )
}

/** Reopens the banner so the visitor can change or withdraw consent. */
export function CookieSettingsLink({ className }: { className?: string }) {
  const { t } = useI18n()
  return (
    <button type="button" className={className} onClick={openConsentSettings}>
      {t.cookies.settings}
    </button>
  )
}
