import { WorkflowGraph } from "@/lib/db/schema"
import toposort from "toposort"

export function validateGraph({ edges, nodes }: WorkflowGraph): Array<string> {
  const problems: Array<string> = []

  const triggers = nodes.filter((n) => n.data.kind === "trigger").length

  if (triggers !== 1) {
    problems.push(
      `A workflow needs exactly one Start trigger (found ${triggers})`
    )
  }

  if (edges.length === 0) {
    problems.push("Connect your nodes before running")
  } else {
    try {
      toposort(edges.map((e) => [e.source, e.target]))
    } catch {
      problems.push(
        "Workflow contains a cycle - Remove the loop before running"
      )
    }
  }
  return problems
}
