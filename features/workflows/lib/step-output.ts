export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue }

// Run metadata is capped at 256KB for the whole run, so a single fat output
// (a long extraction, a big observe result) must not be able to blow the
// budget for every other step.
const MAX_OUTPUT_CHARS = 8_000

export function toStepOutput(value: unknown): JsonValue {
  let serialized: string | undefined

  try {
    serialized = JSON.stringify(value ?? null)
  } catch {
    return { truncated: true, preview: String(value) }
  }

  if (serialized === undefined) return null

  if (serialized.length > MAX_OUTPUT_CHARS) {
    return { truncated: true, preview: serialized.slice(0, MAX_OUTPUT_CHARS) }
  }

  return JSON.parse(serialized) as JsonValue
}

export function toStepError(error: unknown): string {
  if (error instanceof Error) return error.message
  return String(error)
}
