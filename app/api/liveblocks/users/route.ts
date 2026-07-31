import { auth } from "@clerk/nextjs/server"
import { clerkClient } from "@clerk/nextjs/server"
import { NextRequest, NextResponse } from "next/server"

type UserInfo = Liveblocks["UserMeta"]["info"]

export async function POST(request: NextRequest) {
  const { userId, orgId } = await auth()

  if (!userId || !orgId) {
    return new Response("Unauthorized", { status: 401 })
  }

  let userIds: string[]

  try {
    const body = await request.json()
    userIds = body?.userIds

    if (!Array.isArray(userIds)) {
      return NextResponse.json(
        { error: "userIds must be an array" },
        { status: 400 }
      )
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  if (userIds.length === 0) {
    return NextResponse.json([])
  }

  const client = await clerkClient()

  const { data: users } = await client.users.getUserList({
    userId: userIds,
    organizationId: [orgId],
    limit: userIds.length,
  })
  const usersById = new Map(users.map((user) => [user.id, user]))
  const resolved: (UserInfo | null)[] = userIds.map((id) => {
    const user = usersById.get(id)
    if (!user) return null

    return {
      name:
        user.fullName ??
        user.username ??
        user.primaryEmailAddress?.emailAddress ??
        "Anonymous",
      avatar: user.imageUrl,
    }
  })
  return NextResponse.json(resolved)
}
