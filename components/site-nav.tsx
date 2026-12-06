'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SignOutButton } from '@/components/sign-out-button'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { href: '/list', label: 'List' },
  { href: '/pantry', label: 'Pantry' },
  { href: '/recipes', label: 'Recipes' },
  { href: '/household', label: 'Household' },
] as const

export function SiteNav({ householdName }: { householdName: string }) {
  const pathname = usePathname()

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-semibold text-foreground">Pantry &amp; List</span>
          <span className="truncate text-xs text-muted-foreground">{householdName}</span>
        </div>
        <div className="flex items-center gap-2">
          <nav aria-label="Main" className="flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-sm transition-colors',
                    active
                      ? 'bg-secondary font-medium text-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
          <SignOutButton />
        </div>
      </div>
    </header>
  )
}
