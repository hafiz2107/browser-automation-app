import { logger, metadata, task } from "@trigger.dev/sdk"
import toposort from "toposort"
import { getWorkflow } from "../data"
import { Stagehand } from "@browserbasehq/stagehand"
import { nodeExecutors } from "../nodes/node-executors"
import { interpolate } from "../lib/interpolate"
import type { NodeType } from "../nodes/node-registry"
import { toStepError, toStepOutput, type JsonValue } from "../lib/step-output"

export type RunStepStatus = "pending" | "running" | "done" | "failed"

export type RunStep = {
  nodeId: string
  nodeType: NodeType
  title: string
  status: RunStepStatus
  startedAt: number | null
  finishedAt: number | null
  durationMs: number | null
  output: JsonValue
  error: string | null
}

export const runWorkflowTask = task({
  id: "run-workflow",
  run: async ({ orgId, workflowId }: { workflowId: string; orgId: string }) => {
    const workflow = await getWorkflow(orgId, workflowId)

    if (!workflow.graph) throw new Error(`Workflow ${workflowId} has no graph`)

    const { nodes, edges } = workflow.graph
    const byId = new Map(nodes.map((n) => [n.id, n]))

    const connected = new Set(edges.flatMap((e) => [e.source, e.target]))

    const order = toposort
      .array(
        nodes.map((n) => n.id),
        edges.map((e) => [e.source, e.target])
      )
      .filter((id) => connected.has(id))

    logger.log(`Running workflow ${workflow.name}`, { steps: order.length })

    const steps: RunStep[] = order.map((id) => {
      const node = byId.get(id)!
      return {
        nodeId: id,
        nodeType: node.data.type,
        title: node.data.title,
        status: "pending",
        startedAt: null,
        finishedAt: null,
        durationMs: null,
        output: null,
        error: null,
      }
    })

    metadata.set("steps", steps)

    let stagehand: Stagehand | undefined

    const getStageHand = async (): Promise<Stagehand> => {
      if (stagehand) return stagehand
      stagehand = new Stagehand({
        env: "BROWSERBASE",
        apiKey: process.env.BROWSERBASE_API_KEY!,
        model: {
          // modelName: "openai/gpt-4.1-nano",
          modelName: "openai/gpt-4o",
          apiKey: process.env.OPENAI_API_KEY,
        },
        disablePino: true,
        disableAPI: true,
      })

      await stagehand.init()
      return stagehand
    }

    const nodeOutputs: Record<string, unknown> = {}

    const finish = (step: RunStep) => {
      step.finishedAt = Date.now()
      step.durationMs = step.finishedAt - (step.startedAt ?? step.finishedAt)
    }

    try {
      for (const [index, id] of order.entries()) {
        const node = byId.get(id)!
        const step = steps[index]!
        logger.log(`Running node: ${node.data.title}`)

        const executor = nodeExecutors[node.data.type]

        step.status = "running"
        step.startedAt = Date.now()
        metadata.set("steps", steps)
        await metadata.flush()

        try {
          if (executor) {
            const resolvedValues = Object.fromEntries(
              Object.entries(node.data.values ?? {}).map(([k, v]) => [
                k,
                typeof v === "string" ? interpolate(v, nodeOutputs) : v,
              ])
            )

            logger.log(`RESOLVED VALUES: ${JSON.stringify(resolvedValues)}`)

            const output = await executor({
              values: resolvedValues,
              getStageHand,
            })
            nodeOutputs[id] = output ?? null
            step.output = toStepOutput(output)
          }

          step.status = "done"
          finish(step)
          metadata.set("steps", steps)
          await metadata.flush()
        } catch (error) {
          step.status = "failed"
          step.error = toStepError(error)
          finish(step)
          metadata.set("steps", steps)
          await metadata.flush()
          throw error
        }
      }
    } finally {
      await stagehand?.close()
    }

    return { steps }
  },
})
