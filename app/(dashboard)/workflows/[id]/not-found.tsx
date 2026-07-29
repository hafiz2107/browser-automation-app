import { SearchX } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export default function WorkflowNotFound() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center">
      <Empty>
        <EmptyHeader>
          <EmptyMedia>
            <div className="flex size-16 items-center justify-center rounded-2xl bg-muted">
              <SearchX className="size-8 text-foreground" />
            </div>
          </EmptyMedia>
          <EmptyTitle className="text-xl font-semibold tracking-tight">
            Workflow not found
          </EmptyTitle>
          <EmptyDescription>
            The workflow you&apos;re looking for doesn&apos;t exist or may have been deleted.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  )
}
