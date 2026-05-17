'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function signIn(formData: FormData) {
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');

  if (!email || !password) {
    return { error: 'Email and password are required' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  // Verify the user is an admin (non-admins must not log in here)
  const isAdmin = data.user?.app_metadata?.is_admin === true;
  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: 'Account is not an admin' };
  }

  // No revalidatePath needed — redirect triggers a fresh render of /users
  // which will pick up the new session cookies set by signInWithPassword.
  redirect('/users');
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
