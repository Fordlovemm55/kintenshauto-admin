import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    redirect('/login');
  }

  const isAdmin = (user.app_metadata?.is_admin === true)
    || (user.user_metadata?.is_admin === true && process.env.NODE_ENV === 'development');

  if (!isAdmin) {
    redirect('/login?error=not_admin');
  }

  return { user, supabase };
}
