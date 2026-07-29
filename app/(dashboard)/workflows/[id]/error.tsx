"use client"

import { TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

interface WorkflowErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function WorkflowError({ error, reset }: WorkflowErrorProps) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center">
      <Empty>
        <EmptyHeader>
          <EmptyMedia>
            <div className="flex size-16 items-center justify-center rounded-2xl bg-muted">
              <TriangleAlert className="size-8 text-foreground" />
            </div>
          </EmptyMedia>
          <EmptyTitle className="text-xl font-semibold tracking-tight">
            Something went wrong
          </EmptyTitle>
          <EmptyDescription>
            {error.message || "An unexpected error occurred while loading this workflow."}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="lg" className="rounded-xl px-6" onClick={reset}>
            Try again
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
