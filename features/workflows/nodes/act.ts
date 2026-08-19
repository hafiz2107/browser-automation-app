import { Stagehand } from "@browserbasehq/stagehand"

export async function act({
  stagehand,
  instruction,
}: {
  stagehand: Stagehand
  instruction: string
}) {
  const page = stagehand.context.pages()[0]
  const { success, message } = await stagehand.act(instruction, { page })

  return { success, message, url: page.url() }
}
