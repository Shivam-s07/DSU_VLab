import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { createAdminSupabaseClient } from '@/lib/supabase/admin'
import { StudentShell } from '@/components/layout/StudentShell'

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { userId } = await auth()

  if (!userId) {
    redirect('/sign-in')
  }

  const supabase = createAdminSupabaseClient()

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, first_name, last_name, email, avatar_url, profile_completed, role, is_admin')
    .eq('clerk_user_id', userId)
    .single()

  if (error) {
    console.error('[StudentLayout] Profile fetch error:', error)
  }

  if (!profile) {
    redirect('/onboarding')
  }

  if (!profile.profile_completed) {
    redirect('/onboarding')
  }

  // Educators and admins should not use the student shell
  if (profile.role === 'educator' || profile.is_admin) {
    redirect('/educator')
  }

  return (
    <StudentShell profile={profile}>
      {children}
    </StudentShell>
  )
}
