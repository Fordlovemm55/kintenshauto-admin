'use server';

import { requireAdmin } from '@/lib/auth/requireAdmin';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export async function banUser(userId: string) {
  await requireAdmin();
  const admin = createAdminClient();
  // ban_duration='876000h' = 100 years = effectively permanent
  const { error } = await admin.auth.admin.updateUserById(userId, { ban_duration: '876000h' });
  if (error) throw error;
  // Also kick any active device — DELETE on user_devices triggers the desktop
  // app's Realtime postgres_changes listener, which logs out + returns to login.
  await admin.from('user_devices').delete().eq('user_id', userId);
  await admin.from('audit_log').insert({
    user_id: userId, event: 'admin_ban_user',
    detail_json: { by: 'admin', duration: 'permanent' }
  });
  revalidatePath('/users');
}

export async function unbanUser(userId: string) {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(userId, { ban_duration: 'none' });
  if (error) throw error;
  await admin.from('audit_log').insert({
    user_id: userId, event: 'admin_unban_user', detail_json: { by: 'admin' }
  });
  revalidatePath('/users');
}

export async function deleteUser(userId: string) {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) throw error;
  // CASCADE removes user_devices, user_secrets, cloud_* rows
  await admin.from('audit_log').insert({
    user_id: null,
    event: 'admin_delete_user', detail_json: { deleted_user_id: userId, by: 'admin' }
  });
  revalidatePath('/users');
}

export async function resetDevice(userId: string) {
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
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`reset device failed: ${res.status} ${txt}`);
  }
  revalidatePath('/users');
}
