'use server';

import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

const Schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function createUser(formData: FormData) {
  await requireAdmin();
  const raw = {
    email: String(formData.get('email') || '').trim(),
    password: String(formData.get('password') || ''),
  };
  const parsed = Schema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? 'Invalid input' };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
  });
  if (error) return { error: error.message };

  await admin.from('audit_log').insert({
    user_id: data.user.id,
    event: 'admin_create_user',
    detail_json: { by: 'admin', email: parsed.data.email },
  });

  revalidatePath('/users');
  return { ok: true };
}
