import type { Node } from "@xyflow/react"
import {
  Bot,
  Eye,
  Globe,
  Mail,
  MousePointerClick,
  Pointer,
  ScanText,
  type LucideIcon,
} from "lucide-react"

export type StepNodeKind = "trigger" | "action"

export type NodeField = {
  key: string
  label: string
  placeholder?: string
  multiLine?: boolean
  required?: boolean
}

export type NodeOutput = {
  path: string
  label: string
}

export type NodeDefinition = {
  type: string
  kind: StepNodeKind
  label: string
  icon: LucideIcon
  accent: string
  fields: NodeField[]
  outputs: NodeOutput[]
}

export const nodeRegistry = {
  start: {
    type: "start",
    kind: "trigger",
    label: "Start",
    icon: MousePointerClick,
    accent: "bg-blue-500 text-white",
    fields: [],
    outputs: [],
  },
  "open-url": {
    type: "open-url",
    kind: "action",
    label: "Open URL",
    icon: Globe,
    accent: "bg-emerald-500 text-white",
    fields: [
      {
        key: "url",
        label: "URL",
        placeholder: "https://youtube.com",
        required: true,
      },
    ],
    outputs: [
      {
        path: "url",
        label: "URL",
      },
      {
        path: "title",
        label: "Title",
      },
    ],
  },
  act: {
    type: "act",
    kind: "action",
    label: "Act",
    icon: Pointer,
    accent: "bg-violet-500 text-white",
    fields: [
      {
        key: "instruction",
        label: "Instruction",
        placeholder: "Click the sign in button",
        multiLine: true,
        required: true,
      },
    ],
    outputs: [
      {
        path: "success",
        label: "Success",
      },
      {
        path: "message",
        label: "Message",
      },
      {
        path: "url",
        label: "URL",
      },
    ],
  },
  extract: {
    type: "extract",
    kind: "action",
    label: "Extract",
    icon: ScanText,
    accent: "bg-amber-500 text-white",
    fields: [
      {
        key: "instruction",
        label: "Instruction",
        placeholder: "Extract the price of the first search result",
        multiLine: true,
        required: true,
      },
    ],
    outputs: [
      {
        path: "extraction",
        label: "Extraction",
      },
      {
        path: "url",
        label: "URL",
      },
    ],
  },
  observe: {
    type: "observe",
    kind: "action",
    label: "Observe",
    icon: Eye,
    accent: "bg-sky-500 text-white",
    fields: [
      {
        key: "instruction",
        label: "Instruction",
        placeholder: "Find the add to cart buttons",
        multiLine: true,
        required: true,
      },
    ],
    outputs: [
      {
        path: "matches",
        label: "Matches",
      },
      {
        path: "matches[0].selector",
        label: "First match · Selector",
      },
      {
        path: "matches[0].description",
        label: "First match · Description",
      },
      {
        path: "url",
        label: "URL",
      },
    ],
  },
  agent: {
    type: "agent",
    kind: "action",
    label: "Agent",
    icon: Bot,
    accent: "bg-rose-500 text-white",
    fields: [
      {
        key: "instruction",
        label: "Instruction",
        placeholder: "Search for the stock price of NVDA and open the chart",
        multiLine: true,
        required: true,
      },
    ],
    outputs: [
      {
        path: "success",
        label: "Success",
      },
      {
        path: "message",
        label: "Message",
      },
      {
        path: "completed",
        label: "Completed",
      },
      {
        path: "url",
        label: "URL",
      },
    ],
  },
  "send-email": {
    type: "send-email",
    kind: "action",
    label: "Send Email",
    icon: Mail,
    accent: "bg-indigo-500 text-white",
    fields: [
      {
        key: "to",
        label: "To",
        placeholder: "delivered@resend.dev",
        required: true,
      },
      {
        key: "subject",
        label: "Subject",
        placeholder: "Your workflow finished",
        required: true,
      },
      {
        key: "body",
        label: "Body",
        placeholder: "Write the email body here",
        multiLine: true,
        required: true,
      },
    ],
    outputs: [
      {
        path: "id",
        label: "Email ID",
      },
    ],
  },
} satisfies Record<string, NodeDefinition>

export type NodeType = keyof typeof nodeRegistry

export type StepNodeData = {
  type: NodeType
  kind: StepNodeKind
  title: string
  values: Record<string, string>
}

export type StepNodeType = Node<StepNodeData, "step">

export type ActionNodeType = {
  [K in NodeType]: (typeof nodeRegistry)[K]["kind"] extends "action" ? K : never
}[NodeType]
