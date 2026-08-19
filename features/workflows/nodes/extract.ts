import { Stagehand } from "@browserbasehq/stagehand"

export async function extract({
  stagehand,
  instruction,
}: {
  stagehand: Stagehand
  instruction: string
}) {
  const page = stagehand.context.pages()[0]
  const { extraction } = await stagehand.extract(instruction, { page })

  return { extraction, url: page.url() }
}
