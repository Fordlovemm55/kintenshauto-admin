'use server';

import { requireAdmin } from '@/lib/auth/requireAdmin';
import { revalidatePath } from 'next/cache';

export async function forceLogout(userId: string) {
  await requireAdmin();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const adminSecret = process.env.ADMIN_SHARED_SECRET!;
  const url = process.env.SUPABASE_FUNCTIONS_URL || `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1`;

  const res = await fetch(`${url}/admin-reset-device`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${serviceKey}`,
      'X-Admin-Auth': adminSecret,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ user_id: userId }),
  });
  if (!res.ok) throw new Error(`force logout failed: ${res.status}`);
  revalidatePath('/sessions');
}
