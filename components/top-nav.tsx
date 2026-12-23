import Link from "next/link"
import { SettingsIcon } from "lucide-react"

import { AccountActions } from "@/components/account-actions"
import { Logo } from "@/components/logo"
import { NavLink } from "@/components/nav-link"
import { ThemeToggle } from "@/components/theme"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navItemClass = cn(
  buttonVariants({ variant: "ghost" }),
  "rounded-md px-3 text-subtle data-active:bg-secondary data-active:font-semibold data-active:text-foreground"
)

export function TopNav() {
  return (
    <header className="flex h-15 shrink-0 items-center justify-between gap-3 px-4">
      <div className="flex items-center gap-5">
        <Link href="/" className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          {/* The mark alone until there is room for the name. */}
          <Logo className="max-lg:[&>span]:sr-only" />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 max-md:hidden">
          <NavLink href="/explore" exact className={navItemClass}>
            Explore
          </NavLink>
          <NavLink href="/video" className={navItemClass}>
            Video
          </NavLink>
          <NavLink href="/image" className={navItemClass}>
            Image
          </NavLink>
          <NavLink href="/audio" className={navItemClass}>
            Audio
          </NavLink>
          <NavLink href="/studios" className={navItemClass}>
            Studios
          </NavLink>
        </nav>
      </div>
      <div className="flex items-center gap-2 sm:gap-2.5">
        <NavLink
          href="/settings"
          aria-label="Settings"
          title="Settings"
          className={cn(buttonVariants({ variant: "ghost", size: "icon-lg" }), "data-active:bg-secondary")}
        >
          <SettingsIcon aria-hidden="true" />
        </NavLink>
        <ThemeToggle />
        <AccountActions />
      </div>
    </header>
  )
}
