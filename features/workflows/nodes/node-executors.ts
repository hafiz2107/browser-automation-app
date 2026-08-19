import { Stagehand } from "@browserbasehq/stagehand"
import { ActionNodeType, NodeType } from "./node-registry"
import { act } from "./act"
import { agent } from "./agent"
import { extract } from "./extract"
import { observe } from "./observe"
import { openUrl } from "./open-url"
import { sendEmail } from "./send-email"

export type NodeContext = {
  values: Record<string, string>
  getStageHand: () => Promise<Stagehand>
}

export type NodeExecutor = (ctx: NodeContext) => Promise<unknown>

export const nodeExecutors: Partial<Record<NodeType, NodeExecutor>> = {
  "open-url": async ({ values, getStageHand }) => {
    return await openUrl({ stagehand: await getStageHand(), url: values.url })
  },
  act: async ({ values, getStageHand }) => {
    return await act({
      stagehand: await getStageHand(),
      instruction: values.instruction,
    })
  },
  extract: async ({ values, getStageHand }) => {
    return await extract({
      stagehand: await getStageHand(),
      instruction: values.instruction,
    })
  },
  observe: async ({ values, getStageHand }) => {
    return await observe({
      stagehand: await getStageHand(),
      instruction: values.instruction,
    })
  },
  agent: async ({ values, getStageHand }) => {
    return await agent({
      stagehand: await getStageHand(),
      instruction: values.instruction,
    })
  },
  "send-email": async ({ values }) => {
    return await sendEmail({
      to: values.to,
      subject: values.subject,
      body: values.body,
    })
  },
} satisfies Record<ActionNodeType, NodeExecutor>
