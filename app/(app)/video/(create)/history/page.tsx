import type { Metadata } from "next"

import { MobilePane } from "@/components/studio/studio-layout"
import { JobFeed } from "@/components/video/job-feed"
import { PanelHeader, PanelTabs } from "@/components/video/panel"

export const metadata: Metadata = { title: "Video history" }

export default function HistoryPage() {
  return (
    <>
      <MobilePane />
      <PanelHeader>
        <PanelTabs />
      </PanelHeader>
      <h1 className="title-tool shrink-0 px-4 pb-3">Your videos</h1>
      <JobFeed kind="video" />
    </>
  )
}
