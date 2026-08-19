import { resend } from "@/lib/resend"

const FROM = "onboarding@resend.dev"

export async function sendEmail({
  to,
  subject,
  body,
}: {
  to: string
  subject: string
  body: string
}) {
  const { data, error } = await resend.emails.send({
    from: FROM,
    to: [to],
    subject,
    text: body,
  })

  if (error) throw new Error(`Failed to send email: ${error.message}`)
  if (!data) throw new Error("Resend returned no email id")

  return { id: data.id }
}
