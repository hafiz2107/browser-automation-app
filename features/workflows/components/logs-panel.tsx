"use client"

import { formatDistanceToNow } from "date-fns"
import { CheckCircle2, CircleDashed, CircleSlash, XCircle } from "lucide-react"
import prettyMilliseconds from "pretty-ms"

import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

import { nodeRegistry } from "../nodes/node-registry"
import type { RunStep } from "../tasks/run-workflow"
import { NodeIcon } from "./right-sidebar"
import {
  useWorkflowRunsWithSteps,
  type WorkflowRun,
} from "./workflow-runs-provider"

export type SelectedStep = {
  runId: string
  nodeId: string
}

interface LogsPanelProps {
  selected: SelectedStep | null
  onSelectStep: (step: SelectedStep) => void
}

function RunStatusIcon({ run }: { run: WorkflowRun }) {
  if (run.isLive) return <Spinner className="size-3.5 text-muted-foreground" />
  if (run.isFailed) return <XCircle className="size-3.5 text-destructive" />
  if (run.isCancelled)
    return <CircleSlash className="size-3.5 text-muted-foreground" />
  if (run.isSuccess)
    return <CheckCircle2 className="size-3.5 text-emerald-500" />
  return <CircleDashed className="size-3.5 text-muted-foreground" />
}

function StepRow({
  step,
  isLive,
  isSelected,
  onSelect,
}: {
  step: RunStep
  isLive: boolean
  isSelected: boolean
  onSelect: () => void
}) {
  // A settled run can leave a step marked "running" (it was interrupted), so
  // only spin while the run itself is still going.
  const isRunning = step.status === "running" && isLive
  const hasFailed = step.status === "failed"
  const neverRan = step.status === "pending"

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      className={cn(
        "flex w-full items-center gap-2 rounded-md py-1 pr-2 pl-7 text-left text-xs transition-colors",
        "hover:bg-accent hover:text-accent-foreground",
        isSelected && "bg-accent text-accent-foreground",
        neverRan && "opacity-45"
      )}
    >
      {/* A run kept from before a registry change can name a node type that no longer exists. */}
      {nodeRegistry[step.nodeType] ? (
        <NodeIcon type={step.nodeType} className="size-5" />
      ) : (
        <span className="size-5 shrink-0 rounded-md bg-muted" />
      )}

      <span
        className={cn("truncate font-medium", hasFailed && "text-destructive")}
      >
        {step.title}
      </span>

      <span className="ml-auto shrink-0 text-muted-foreground tabular-nums">
        {isRunning ? (
          <Spinner className="size-3.5" />
        ) : step.durationMs === null ? (
          "—"
        ) : (
          prettyMilliseconds(step.durationMs)
        )}
      </span>
    </button>
  )
}

function RunGroup({
  run,
  selected,
  onSelectStep,
}: {
  run: WorkflowRun
} & LogsPanelProps) {
  return (
    <li>
      <div className="sticky top-0 z-10 flex items-center gap-2 bg-background px-2 py-1 text-xs">
        <RunStatusIcon run={run} />
        <span className="font-medium">
          {formatDistanceToNow(run.createdAt, { addSuffix: true })}
        </span>
        <span className="truncate text-muted-foreground">{run.id}</span>
        {run.durationMs > 0 && (
          <span className="ml-auto shrink-0 text-muted-foreground tabular-nums">
            {prettyMilliseconds(run.durationMs)}
          </span>
        )}
      </div>

      {run.steps.length === 0 ? (
        <p className="py-1 pl-7 text-xs text-muted-foreground">No steps</p>
      ) : (
        run.steps.map((step) => (
          <StepRow
            key={step.nodeId}
            step={step}
            isLive={run.isLive}
            isSelected={
              selected?.runId === run.id && selected?.nodeId === step.nodeId
            }
            onSelect={() =>
              onSelectStep({ runId: run.id, nodeId: step.nodeId })
            }
          />
        ))
      )}
    </li>
  )
}

export function LogsPanel({ selected, onSelectStep }: LogsPanelProps) {
  const runs = useWorkflowRunsWithSteps()

  if (runs.length === 0) {
    return (
      <p className="p-3 text-xs text-muted-foreground">
        No runs yet. Hit Run to start one.
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-1 p-1">
      {runs.map((run) => (
        <RunGroup
          key={run.id}
          run={run}
          selected={selected}
          onSelectStep={onSelectStep}
        />
      ))}
    </ul>
  )
}
