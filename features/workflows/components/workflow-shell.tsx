"use client"

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"

interface WorkflowShellProps {
  workflowId: string
}

export function WorkflowShell({ workflowId: _ }: WorkflowShellProps) {
  return (
    <ResizablePanelGroup orientation="horizontal" className="size-full">
      {/* Left: primary column */}
      <ResizablePanel minSize="30rem">
        <ResizablePanelGroup orientation="vertical">
          {/* Canvas */}
          <ResizablePanel
            minSize="18rem"
            className="flex items-center justify-center text-sm text-muted-foreground"
          >
            Canvas
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel
            defaultSize="8rem"
            minSize="6rem"
            className="flex items-center justify-center text-sm text-muted-foreground"
          >
            Logs
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>

      <ResizableHandle withHandle />

      <ResizablePanel
        defaultSize="16rem"
        minSize="14rem"
        maxSize="36rem"
        className="flex items-center justify-center text-sm text-muted-foreground"
      >
        Inspector
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
