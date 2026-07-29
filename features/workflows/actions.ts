"use server"

import { auth as clerkAuth } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { auth, tasks } from "@trigger.dev/sdk"

import type { helloWorldTask } from "@/trigger/example"

import { createWorkflow } from "./data"

export async function runWorkflowAction() {
  const handle = await tasks.trigger<typeof helloWorldTask>("hello-world", {
    message: "Hello from right-sidebar",
  })

  const publicAccessToken = await auth.createPublicToken({
    scopes: { read: { runs: [handle.id] } },
  })

  return { runId: handle.id, publicAccessToken }
}

export async function createWorkflowAction(name: string) {
  const { orgId } = await clerkAuth()

  if (!orgId) {
    throw new Error(
      "No active organization. Please select an organization to continue."
    )
  }

  const workflow = await createWorkflow(orgId, name)

  revalidatePath("/", "layout")
  redirect(`/workflows/${workflow.id}`)
}
