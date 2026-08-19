/**
 * Resolve a dotted/bracket-notation path against an arbitrary value.
 *
 * Supported path segments:
 *   - plain keys:        someNodeId.title
 *   - bracket indices:   someNodeId.items[0].name
 *
 * Returns `undefined` when any segment along the way is missing.
 */

const PLACEHOLDER = /\{\{\s*([\w$.\[\]\-]+?)\s*\}\}/g

function getByPath(root: unknown, path: string): unknown {
  // Normalise bracket notation: "items[0]" → "items.0"
  const segments = path
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .filter(Boolean)

  let current: unknown = root
  for (const seg of segments) {
    if (current === null || current === undefined) return undefined
    current = (current as Record<string, unknown>)[seg]
  }
  return current
}

/**
 * Replace every `{{ nodeId.path }}` placeholder in `text` with the
 * corresponding value from `nodeOutputs`.
 *
 * - Unknown / missing paths  → replaced with `""`
 * - Objects / arrays         → replaced with their JSON representation
 * - Primitives               → replaced with their string coercion
 *
 * @param text        The field text that may contain placeholders.
 * @param nodeOutputs A map from node-id to that node's output for this run.
 */
export function interpolate(
  text: string,
  nodeOutputs: Record<string, unknown>
): string {
  return text.replace(PLACEHOLDER, (_match, expr: string) => {
    // Split on the first "." to separate nodeId from the rest of the path.
    const dotIndex = expr.indexOf(".")
    const nodeId = dotIndex === -1 ? expr : expr.slice(0, dotIndex)
    const remainingPath = dotIndex === -1 ? "" : expr.slice(dotIndex + 1)

    const nodeOutput = nodeOutputs[nodeId]
    if (nodeOutput === undefined || nodeOutput === null) return ""

    const value = remainingPath
      ? getByPath(nodeOutput, remainingPath)
      : nodeOutput

    if (value === undefined || value === null) return ""
    if (typeof value === "object") return JSON.stringify(value)
    return String(value)
  })
}
