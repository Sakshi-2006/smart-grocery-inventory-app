import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { getSessionUser } from '@/lib/session'

export default async function SignUpPage() {
  if (await getSessionUser()) redirect('/list')
  return <AuthForm mode="sign-up" />
}
