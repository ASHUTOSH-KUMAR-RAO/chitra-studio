import type { Metadata } from "next"

import { ApiKeySection } from "@/components/settings/api-key-section"
import { ProfileSection, ThemeSection } from "@/components/settings/sections"
import { ScrollArea } from "@/components/ui/scroll-area"

export const metadata: Metadata = { title: "Settings" }

export default function SettingsPage() {
  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-4 pb-10">
        <h1 className="text-2xl/8 font-semibold">Settings</h1>
        <ProfileSection />
        <ThemeSection />
        <ApiKeySection />
      </div>
    </ScrollArea>
  )
}
