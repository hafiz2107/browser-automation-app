"use client"

import { cn } from "@/lib/utils"

import { nodeRegistry } from "../nodes/node-registry"
import type { JsonValue } from "../lib/step-output"
import type { RunStep } from "../tasks/run-workflow"
import type { SelectedStep } from "./logs-panel"
import { NodeIcon } from "./right-sidebar"
import { useWorkflowRunsWithSteps } from "./workflow-runs-provider"

// Outputs too large for run metadata are stored as a preview by `toStepOutput`.
function truncatedPreview(output: JsonValue): string | null {
  if (!output || typeof output !== "object" || Array.isArray(output))
    return null
  return output.truncated === true && typeof output.preview === "string"
    ? output.preview
    : null
}

function Note({ children }: { children: React.ReactNode }) {
  return <p className="p-3 text-xs text-muted-foreground">{children}</p>
}

function Code({
  children,
  variant = "default",
}: {
  children: React.ReactNode
  variant?: "default" | "error"
}) {
  return (
    <pre
      className={cn(
        "p-3 font-mono text-xs break-words whitespace-pre-wrap",
        variant === "error" && "text-destructive"
      )}
    >
      {children}
    </pre>
  )
}

function StepResult({ step }: { step: RunStep }) {
  if (step.error) return <Code variant="error">{step.error}</Code>

  if (step.status === "pending") return <Note>This step has not run yet.</Note>

  if (step.status === "running")
    return <Note>Waiting for this step to finish…</Note>

  const preview = truncatedPreview(step.output)

  if (preview) {
    return (
      <>
        <Code>{preview}</Code>
        <p className="px-3 pb-3 text-xs text-muted-foreground">
          Output was too large to keep in full and has been truncated.
        </p>
      </>
    )
  }

  if (step.output === null) return <Note>This step produced no output.</Note>

  return <Code>{JSON.stringify(step.output, null, 2)}</Code>
}

export function InspectorPanel({ selected }: { selected: SelectedStep }) {
  const runs = useWorkflowRunsWithSteps()

  const step = runs
    .find((run) => run.id === selected.runId)
    ?.steps.find((s) => s.nodeId === selected.nodeId)

  if (!step) return <Note>This step is no longer available.</Note>

  return (
    <div className="flex size-full min-h-0 flex-col">
      <div className="flex items-center gap-2 px-2 py-1 text-xs">
        {nodeRegistry[step.nodeType] && (
          <NodeIcon type={step.nodeType} className="size-5" />
        )}
        <span className="truncate font-medium">{step.title}</span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <StepResult step={step} />
      </div>
    </div>
  )
}
