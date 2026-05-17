import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { cache } from 'react';

// React cache() dedupes the getUser() call across server components rendered
// in the same request — layout + page both call requireAdmin() but only one
// network round-trip to Supabase happens per render.
export const requireAdmin = cache(async () => {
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
});
