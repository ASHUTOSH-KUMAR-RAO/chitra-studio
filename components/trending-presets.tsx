"use client"

import { PresetCard } from "@/components/preset-card"
import { presets } from "@/lib/presets"
import { selectPreset } from "@/lib/video-draft"

/** Explore's presets: picking one opens Create Video with it selected. */
export function TrendingPresets() {
  return (
    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6">
      {presets.map((preset) => (
        <PresetCard
          key={preset.slug}
          preset={preset}
          href="/video"
          onSelect={() => selectPreset(preset.slug)}
          className="aspect-3/4"
        />
      ))}
    </div>
  )
}
