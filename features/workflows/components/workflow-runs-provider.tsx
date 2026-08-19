"use client"

import { createContext, useContext, useMemo } from "react"
import {
  useRealtimeRunsWithTag,
  type UseRealtimeRunsInstance,
} from "@trigger.dev/react-hooks"

import type { RunStep, runWorkflowTask } from "../tasks/run-workflow"

type WorkflowRunsContextValue = UseRealtimeRunsInstance<typeof runWorkflowTask>

const WorkflowRunsContext = createContext<WorkflowRunsContextValue | null>(null)

interface WorkflowRunsProviderProps {
  workflowId: string
  publicAccessToken: string
  children: React.ReactNode
}

export function WorkflowRunsProvider({
  workflowId,
  publicAccessToken,
  children,
}: WorkflowRunsProviderProps) {
  const { runs, error, stop } = useRealtimeRunsWithTag<typeof runWorkflowTask>(
    `workflow:${workflowId}`,
    { accessToken: publicAccessToken }
  )

  const value = useMemo(() => ({ runs, error, stop }), [runs, error, stop])

  return (
    <WorkflowRunsContext.Provider value={value}>
      {children}
    </WorkflowRunsContext.Provider>
  )
}

export function useWorkflowRuns(): WorkflowRunsContextValue {
  const context = useContext(WorkflowRunsContext)

  if (!context) {
    throw new Error(
      "useWorkflowRuns must be used inside a <WorkflowRunsProvider>"
    )
  }

  return context
}

function toSteps(value: unknown): RunStep[] | undefined {
  return Array.isArray(value) ? (value as RunStep[]) : undefined
}

const LIVE_STATUSES = ["QUEUED", "EXECUTING"]

export function useLatestRunSteps(): { steps: RunStep[]; isLive: boolean } {
  const { runs } = useWorkflowRuns()

  return useMemo(() => {
    const latest = runs.reduce<(typeof runs)[number] | undefined>(
      (newest, run) =>
        !newest || run.createdAt > newest.createdAt ? run : newest,
      undefined
    )

    if (!latest) return { steps: [], isLive: false }

    const steps =
      toSteps(latest.output?.steps) ?? toSteps(latest.metadata?.steps) ?? []

    return { steps, isLive: LIVE_STATUSES.includes(latest.status) }
  }, [runs])
}
