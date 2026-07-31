"use server"

import { auth as clerkAuth } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { auth, tasks } from "@trigger.dev/sdk"

import type { helloWorldTask } from "@/trigger/example"
import { liveblocks } from "@/lib/liveblocks"

import { createWorkflow, deleteWorkflow } from "./data"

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

export async function deleteWorkflowAction(workflowId: string) {
  const { orgId } = await clerkAuth()

  if (!orgId) {
    throw new Error(
      "No active organization. Please select an organization to continue."
    )
  }

  const workflow = await deleteWorkflow(orgId, workflowId)
  if (!workflow) throw new Error("Workflow not found")

  try {
    await liveblocks.deleteRoom(workflowId)
  } catch (err: unknown) {
    const status = (err as { status?: number }).status
    if (status !== 404) throw err
  }

  revalidatePath("/workflows", "layout")
  redirect("/")
}
