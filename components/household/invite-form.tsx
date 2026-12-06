'use client'

import { useActionState } from 'react'
import { inviteMember } from '@/app/actions/household'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { initialActionState } from '@/lib/action-state'

export function InviteForm() {
  const [state, formAction, pending] = useActionState(inviteMember, initialActionState)

  return (
    <section aria-labelledby="invite-heading" className="rounded-lg border bg-card p-4">
      <h2 id="invite-heading" className="font-medium">
        Invite someone
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        They need an account first. After you invite them, they can switch to this household from their Household page.
      </p>
      <form action={formAction} className="mt-4 flex flex-wrap items-end gap-3">
        <div className="flex min-w-64 flex-1 flex-col gap-2">
          <Label htmlFor="invite-email">Email</Label>
          <Input id="invite-email" name="email" type="email" required autoComplete="off" />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? 'Inviting...' : 'Invite'}
        </Button>
        {state.error && (
          <p role="alert" className="w-full text-sm text-destructive">
            {state.error}
          </p>
        )}
      </form>
    </section>
  )
}
