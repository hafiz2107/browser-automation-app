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

type RealtimeRun = WorkflowRunsContextValue["runs"][number]

export type WorkflowRun = RealtimeRun & {
  steps: RunStep[]
  isLive: boolean
}

/**
 * Every run for this workflow, newest first, with its steps resolved. A live
 * run only has them on `metadata`; once it settles the final array lands on
 * `output`, so prefer the output and fall back to the metadata.
 */
export function useWorkflowRunsWithSteps(): WorkflowRun[] {
  const { runs } = useWorkflowRuns()

  return useMemo(
    () =>
      runs
        .map((run) => ({
          ...run,
          steps:
            toSteps(run.output?.steps) ?? toSteps(run.metadata?.steps) ?? [],
          isLive: run.isQueued || run.isExecuting || run.isWaiting,
        }))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
    [runs]
  )
}

export function useLatestRun(): WorkflowRun | undefined {
  return useWorkflowRunsWithSteps()[0]
}

export function useLatestRunSteps(): { steps: RunStep[]; isLive: boolean } {
  const latest = useLatestRun()

  return {
    steps: latest?.steps ?? [],
    isLive: latest?.isLive ?? false,
  }
}
