import { tasks } from "@trigger.dev/sdk"

import { captureError } from "@/lib/monitoring/server"

// Fires once a run has failed for good, after its retries. The report is sent
// before this returns, so before the worker can exit.
tasks.onFailure(async ({ error, ctx }) => {
  await captureError(error, {
    source: "worker",
    task: ctx.task.id,
    run_id: ctx.run.id,
  })
})

// A cancelled run gets up to 30 seconds to finish, so one that is already
// saving a result can see its row is gone and delete the files.
tasks.onCancel(async ({ runPromise }) => {
  await runPromise.catch(() => {})
})
