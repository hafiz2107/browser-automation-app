"use client"

import { useState } from "react"

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"

import { InspectorPanel } from "./inspector-panel"
import { LogsPanel, type SelectedStep } from "./logs-panel"

export function ConsolePanel() {
  const [selected, setSelected] = useState<SelectedStep | null>(null)

  const toggleStep = (step: SelectedStep) => {
    setSelected((current) =>
      current?.runId === step.runId && current?.nodeId === step.nodeId
        ? null
        : step
    )
  }

  return (
    <div className="flex size-full min-h-0 flex-col bg-background">
      <div className="border-b border-border bg-card px-3 py-1.5 text-sm font-semibold">
        Console
      </div>
      <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1">
        <ResizablePanel id="logs" minSize="14rem" className="overflow-y-auto">
          <LogsPanel selected={selected} onSelectStep={toggleStep} />
        </ResizablePanel>

        {selected && (
          <>
            <ResizableHandle withHandle />

            <ResizablePanel
              id="inspector"
              defaultSize="28rem"
              minSize="12rem"
              groupResizeBehavior="preserve-pixel-size"
            >
              <InspectorPanel selected={selected} />
            </ResizablePanel>
          </>
        )}
      </ResizablePanelGroup>
    </div>
  )
}
