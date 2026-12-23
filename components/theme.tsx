"use client"

import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

const ORDER = ["system", "light", "dark"] as const

/**
 * Runs before first paint: applies the saved theme, and follows the system while
 * none is saved. `window.setTheme` is how the toggle changes it.
 */
const SCRIPT = `(function(){var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)"),t="system";try{t=localStorage.getItem("theme")||t}catch(e){}function a(){d.dataset.theme=t;d.classList.toggle("dark",t==="dark"||(t==="system"&&m.matches))}a();m.addEventListener("change",a);window.setTheme=function(n){t=n;try{localStorage.setItem("theme",n)}catch(e){}a()}})()`

declare global {
  interface Window {
    setTheme: (theme: (typeof ORDER)[number]) => void
  }
}

export function ThemeScript() {
  return (
    <script
      // The client never runs it again, and typing it as text keeps React quiet.
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SCRIPT }}
    />
  )
}

/** Cycles system, light, dark. CSS picks the icon, so there is nothing to hydrate wrong. */
export function ThemeToggle() {
  return (
    <Button
      variant="ghost"
      size="icon-lg"
      title="Change theme"
      onClick={() => {
        const current = document.documentElement.dataset.theme
        const at = ORDER.findIndex((theme) => theme === current)
        window.setTheme(ORDER[(at + 1) % ORDER.length])
      }}
    >
      <MonitorIcon aria-hidden="true" className="hidden [html[data-theme=system]_&]:block" />
      <SunIcon aria-hidden="true" className="hidden [html[data-theme=light]_&]:block" />
      <MoonIcon aria-hidden="true" className="hidden [html[data-theme=dark]_&]:block" />
      <span className="sr-only hidden [html[data-theme=system]_&]:inline">Theme: system. Change theme</span>
      <span className="sr-only hidden [html[data-theme=light]_&]:inline">Theme: light. Change theme</span>
      <span className="sr-only hidden [html[data-theme=dark]_&]:inline">Theme: dark. Change theme</span>
    </Button>
  )
}
