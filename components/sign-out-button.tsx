'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'

export function SignOutButton() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function handleSignOut() {
    startTransition(async () => {
      await authClient.signOut()
      router.replace('/sign-in')
      router.refresh()
    })
  }

  return (
    <Button variant="outline" size="sm" onClick={handleSignOut} disabled={pending}>
      Sign out
    </Button>
  )
}
