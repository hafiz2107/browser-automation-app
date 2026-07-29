"use client"

import { useState, useTransition } from "react"
import { useRealtimeRun } from "@trigger.dev/react-hooks"
import { CheckCircle2, Loader2, Play, XCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { runWorkflowAction } from "@/features/workflows/actions"
import type { helloWorldTask } from "@/trigger/example"

type RunHandle = { runId: string; publicAccessToken: string }

function statusIcon(status: string | undefined) {
  if (!status)
    return <Loader2 className="size-4 animate-spin text-muted-foreground" />
  if (status === "COMPLETED")
    return <CheckCircle2 className="size-4 text-green-500" />
  if (
    status === "FAILED" ||
    status === "CRASHED" ||
    status === "SYSTEM_FAILURE"
  )
    return <XCircle className="size-4 text-destructive" />
  return <Loader2 className="size-4 animate-spin text-muted-foreground" />
}

function RunStatus({ handle }: { handle: RunHandle }) {
  const { run, error } = useRealtimeRun<typeof helloWorldTask>(handle.runId, {
    accessToken: handle.publicAccessToken,
    enabled: true,
    skipColumns: ["payload"],
  })

  if (error) {
    return (
      <p className="text-xs wrap-break-word text-destructive">
        {error.message}
      </p>
    )
  }

  return (
    <div className="flex w-full flex-col gap-2 text-xs">
      <div className="flex items-center gap-2">
        {statusIcon(run?.status)}
        <span className="font-medium capitalize">
          {run?.status?.toLowerCase().replace(/_/g, " ") ?? "Queued…"}
        </span>
      </div>

      {run?.output && (
        <div className="rounded-md bg-muted p-2 font-mono wrap-break-word whitespace-pre-wrap">
          {JSON.stringify(run.output, null, 2)}
        </div>
      )}
    </div>
  )
}

export function RightSidebar() {
  const [isPending, startTransition] = useTransition()
  const [handle, setHandle] = useState<RunHandle | null>(null)

  function handleRun() {
    startTransition(async () => {
      const result = await runWorkflowAction()
      setHandle(result)
    })
  }

  return (
    <div className="flex size-full flex-col items-center gap-4 p-4">
      <Button onClick={handleRun} disabled={isPending} className="w-full">
        {isPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Play className="size-4" />
        )}
        {isPending ? "Triggering…" : "Run"}
      </Button>

      {handle && <RunStatus handle={handle} />}
    </div>
  )
}
