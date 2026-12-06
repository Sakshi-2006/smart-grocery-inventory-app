import { SiteNav } from '@/components/site-nav'
import { requireHousehold } from '@/lib/session'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { householdName } = await requireHousehold()

  return (
    <div className="flex min-h-svh flex-col">
      <SiteNav householdName={householdName} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">{children}</main>
    </div>
  )
}
