'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import type { ActionState } from '@/lib/action-state'
import { db } from '@/lib/db'
import { householdMember, user } from '@/lib/db/schema'
import { ACTIVE_HOUSEHOLD_COOKIE, requireHousehold } from '@/lib/session'
import { firstIssueMessage, parseOrThrow } from '@/lib/validation'

const inviteSchema = z.object({
  email: z.email('Enter a valid email address').transform((value) => value.toLowerCase()),
})

const switchSchema = z.object({
  householdId: z.string().min(1),
})

export async function inviteMember(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const context = await requireHousehold()
  if (context.role !== 'OWNER') {
    return { error: 'Only the household owner can invite members.' }
  }

  const parsed = inviteSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: firstIssueMessage(parsed.error) }

  const [invitee] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, parsed.data.email))
    .limit(1)
  if (!invitee) {
    return { error: 'No account exists for that email yet. Ask them to sign up first.' }
  }

  const [existing] = await db
    .select({ id: householdMember.id })
    .from(householdMember)
    .where(
      and(
        eq(householdMember.householdId, context.householdId),
        eq(householdMember.userId, invitee.id),
      ),
    )
    .limit(1)
  if (existing) return { error: 'That person is already in this household.' }

  await db.insert(householdMember).values({
    id: crypto.randomUUID(),
    householdId: context.householdId,
    userId: invitee.id,
    role: 'MEMBER',
  })

  revalidatePath('/household')
  return { error: null }
}

export async function switchHousehold(formData: FormData) {
  const context = await requireHousehold()
  const { householdId } = parseOrThrow(switchSchema, Object.fromEntries(formData))

  if (!context.memberships.some((membership) => membership.householdId === householdId)) {
    throw new Error('You are not a member of that household')
  }

  // The preview renders the app in a cross-site iframe, so the cookie needs SameSite=None in development.
  const isDevelopment = process.env.NODE_ENV === 'development'
  const store = await cookies()
  store.set(ACTIVE_HOUSEHOLD_COOKIE, householdId, {
    httpOnly: true,
    path: '/',
    secure: true,
    sameSite: isDevelopment ? 'none' : 'lax',
    maxAge: 60 * 60 * 24 * 365,
  })

  revalidatePath('/', 'layout')
}
