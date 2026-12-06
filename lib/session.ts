import { cache } from 'react'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { asc, eq } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { household, householdMember } from '@/lib/db/schema'

export const ACTIVE_HOUSEHOLD_COOKIE = 'active_household'

export type Role = 'OWNER' | 'MEMBER'

export type HouseholdMembership = {
  householdId: string
  householdName: string
  role: Role
}

export type HouseholdContext = HouseholdMembership & {
  userId: string
  userName: string
  memberships: HouseholdMembership[]
}

export const getSessionUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() })
  return session?.user ?? null
})

export const requireUser = cache(async () => {
  const user = await getSessionUser()
  if (!user) redirect('/sign-in')
  return user
})

async function listMemberships(userId: string): Promise<HouseholdMembership[]> {
  const rows = await db
    .select({
      householdId: householdMember.householdId,
      householdName: household.name,
      role: householdMember.role,
    })
    .from(householdMember)
    .innerJoin(household, eq(household.id, householdMember.householdId))
    .where(eq(householdMember.userId, userId))
    .orderBy(asc(householdMember.joinedAt))

  return rows.map((row) => ({ ...row, role: row.role === 'OWNER' ? 'OWNER' : 'MEMBER' }))
}

export async function createHousehold(userId: string, name: string) {
  const householdId = crypto.randomUUID()
  await db.transaction(async (tx) => {
    await tx.insert(household).values({ id: householdId, name })
    await tx.insert(householdMember).values({
      id: crypto.randomUUID(),
      householdId,
      userId,
      role: 'OWNER',
    })
  })
  return householdId
}

export const requireHousehold = cache(async (): Promise<HouseholdContext> => {
  const user = await requireUser()

  let memberships = await listMemberships(user.id)
  if (memberships.length === 0) {
    const firstName = user.name?.split(' ')[0] || 'My'
    await createHousehold(user.id, `${firstName}'s household`)
    memberships = await listMemberships(user.id)
  }

  const preferredId = (await cookies()).get(ACTIVE_HOUSEHOLD_COOKIE)?.value
  const active = memberships.find((m) => m.householdId === preferredId) ?? memberships[0]

  return {
    ...active,
    userId: user.id,
    userName: user.name,
    memberships,
  }
})
