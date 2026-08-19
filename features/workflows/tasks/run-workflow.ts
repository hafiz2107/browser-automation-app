import { logger, task } from "@trigger.dev/sdk"
import toposort from "toposort"
import { getWorkflow } from "../data"
import { Stagehand } from "@browserbasehq/stagehand"
import { nodeExecutors } from "../nodes/node-executors"
import { interpolate } from "../lib/interpolate"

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

    let stagehand: Stagehand | undefined

    const getStageHand = async (): Promise<Stagehand> => {
      if (stagehand) return stagehand
      stagehand = new Stagehand({
        env: "BROWSERBASE",
        apiKey: process.env.BROWSERBASE_API_KEY!,
        model: "google/gemini-2.5-flash",
        disablePino: true,
        disableAPI: true,
      })

      await stagehand.init()
      return stagehand
    }

    const nodeOutputs: Record<string, unknown> = {}

    try {
      for (const id of order) {
        const node = byId.get(id)!
        logger.log(`Running node: ${node.data.title}`)

        const executor = nodeExecutors[node.data.type]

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
        }
      }
    } finally {
      await stagehand?.close()
    }

    return { steps: order.length }
  },
})
