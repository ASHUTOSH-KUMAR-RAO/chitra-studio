import type { Metadata } from "next"

import { EditRail } from "@/components/video/edit-rail"
import { JobFeed } from "@/components/video/job-feed"
import { Panel, PanelHeader } from "@/components/video/panel"

export const metadata: Metadata = { title: "Edit video" }

export default function EditVideoPage() {
  return (
    <>
      <EditRail />
      <Panel>
        <PanelHeader>
          <h1 className="title-tool">Edit video</h1>
        </PanelHeader>
        <JobFeed kind="video-edit" />
      </Panel>
    </>
  )
}
