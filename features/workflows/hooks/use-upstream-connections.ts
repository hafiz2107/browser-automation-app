"use client"

import { useMemo } from "react"
import { useNodes, useEdges, getIncomers } from "@xyflow/react"
import { nodeRegistry } from "../nodes/node-registry"
import type { StepNodeType } from "../nodes/node-registry"

export type UpstreamConnection = {
  /** Ready-to-insert placeholder, e.g. `{{ nodeId.title }}` */
  token: string
  /** Human-friendly label, e.g. "Open URL 1 · Title" */
  label: string
  /** The source node's type key, e.g. "open-url" — use to look up its icon */
  nodeType: string
}

/**
 * Returns every output exposed by nodes that are upstream of `selectedNodeId`,
 * following edges all the way back to the root.
 *
 * Re-computes automatically whenever nodes or edges change (e.g. on connect /
 * disconnect), because `useNodes` and `useEdges` subscribe to the ReactFlow
 * store.
 *
 * Must be called from inside a `<ReactFlow>` tree.
 */
export function useUpstreamConnections(): UpstreamConnection[] {
  const nodes = useNodes<StepNodeType>()
  const edges = useEdges()
  const selectedNodeId = nodes.find((n) => n.selected)?.id

  return useMemo(() => {
    if (!selectedNodeId) return []

    const selectedNode = nodes.find((n) => n.id === selectedNodeId)
    if (!selectedNode) return []

    const visited = new Set<string>()
    const queue: StepNodeType[] = [selectedNode]

    while (queue.length > 0) {
      const current = queue.shift()!
      const parents = getIncomers(current, nodes, edges) as StepNodeType[]
      for (const parent of parents) {
        if (!visited.has(parent.id)) {
          visited.add(parent.id)
          queue.push(parent)
        }
      }
    }

    const connections: UpstreamConnection[] = []

    for (const nodeId of visited) {
      const node = nodes.find((n) => n.id === nodeId)
      if (!node) continue

      const definition =
        nodeRegistry[node.data.type as keyof typeof nodeRegistry]
      if (!definition || definition.outputs.length === 0) continue

      for (const output of definition.outputs) {
        connections.push({
          token: `{{ ${nodeId}.${output.path} }}`,
          label: `${node.data.title} · ${output.label}`,
          nodeType: node.data.type,
        })
      }
    }

    return connections
  }, [selectedNodeId, nodes, edges])
}
