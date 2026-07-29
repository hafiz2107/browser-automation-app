"use client"

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { RightSidebar } from "./right-sidebar"

interface WorkflowShellProps {
  workflowId: string
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function WorkflowShell({ workflowId: _ }: WorkflowShellProps) {
  return (
    <ResizablePanelGroup orientation="horizontal" className="size-full">
      <ResizablePanel minSize="30rem">
        <ResizablePanelGroup orientation="vertical">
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

      <ResizablePanel defaultSize="16rem" minSize="14rem" maxSize="36rem">
        <RightSidebar />
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
