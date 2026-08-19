import { Stagehand } from "@browserbasehq/stagehand"
import { ActionNodeType, NodeType } from "./node-registry"
import { openUrl } from "./open-url"

export type NodeContext = {
  values: Record<string, string>
  getStageHand: () => Promise<Stagehand>
}

export type NodeExecutor = (ctx: NodeContext) => Promise<unknown>

export const nodeExecutors: Partial<Record<NodeType, NodeExecutor>> = {
  "open-url": async ({ values, getStageHand }) => {
    return await openUrl({ stagehand: await getStageHand(), url: values.url })
  },
} satisfies Record<ActionNodeType, NodeExecutor>
