import { switchHousehold } from '@/app/actions/household'
import { InviteForm } from '@/components/household/invite-form'
import { Button } from '@/components/ui/button'
import { getMembers } from '@/lib/queries'
import { requireHousehold } from '@/lib/session'

export default async function HouseholdPage() {
  const context = await requireHousehold()
  const members = await getMembers(context.householdId)

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Household</h1>
        <p className="text-sm text-muted-foreground">
          {context.householdName}. Everyone here shares the pantry, list, and recipes.
        </p>
      </header>

      <section aria-labelledby="members-heading" className="flex flex-col gap-3">
        <h2 id="members-heading" className="font-medium">
          Members
        </h2>
        <ul className="divide-y rounded-lg border bg-card px-4">
          {members.map((member) => (
            <li key={member.id} className="flex items-center justify-between gap-3 py-3">
              <span className="text-foreground">
                {member.name}
                {member.id === context.userId && (
                  <span className="text-muted-foreground"> (you)</span>
                )}
              </span>
              <span className="text-sm text-muted-foreground">
                {member.role === 'OWNER' ? 'Owner' : 'Member'}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {context.role === 'OWNER' ? (
        <InviteForm />
      ) : (
        <p className="text-sm text-muted-foreground">Only the household owner can invite members.</p>
      )}

      {context.memberships.length > 1 && (
        <section aria-labelledby="households-heading" className="flex flex-col gap-3">
          <h2 id="households-heading" className="font-medium">
            Your households
          </h2>
          <ul className="divide-y rounded-lg border bg-card px-4">
            {context.memberships.map((membership) => (
              <li
                key={membership.householdId}
                className="flex items-center justify-between gap-3 py-3"
              >
                <span className="text-foreground">{membership.householdName}</span>
                {membership.householdId === context.householdId ? (
                  <span className="text-sm text-muted-foreground">Current</span>
                ) : (
                  <form action={switchHousehold}>
                    <input type="hidden" name="householdId" value={membership.householdId} />
                    <Button type="submit" variant="outline" size="sm">
                      Switch
                    </Button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
