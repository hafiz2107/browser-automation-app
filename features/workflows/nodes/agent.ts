import { Stagehand } from "@browserbasehq/stagehand"

export async function agent({
  stagehand,
  instruction,
}: {
  stagehand: Stagehand
  instruction: string
}) {
  const page = stagehand.context.pages()[0]
  const { success, message, completed } = await stagehand
    .agent()
    .execute({ instruction, page })

  return { success, message, completed, url: page.url() }
}
