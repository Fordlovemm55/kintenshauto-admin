'use server';

import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

const PublishSchema = z.object({
  version: z.string().regex(/^\d+\.\d+\.\d+(-\w+(\.\d+)?)?$/, 'Must be semver (e.g. 1.2.3 or 1.2.3-beta.1)'),
  release_notes_md: z.string().optional(),
  download_url: z.string().url().optional().or(z.literal('')),
  min_required: z.boolean(),
});

export async function publishVersion(formData: FormData) {
  const { user } = await requireAdmin();
  const raw = {
    version: String(formData.get('version') || '').trim(),
    release_notes_md: String(formData.get('release_notes_md') || ''),
    download_url: String(formData.get('download_url') || ''),
    min_required: formData.get('min_required') === 'on',
  };
  const parsed = PublishSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? 'Invalid input' };
  }

  const admin = createAdminClient();
  const { error } = await admin.from('app_versions').insert({
    version: parsed.data.version,
    release_notes_md: parsed.data.release_notes_md || null,
    download_url: parsed.data.download_url || null,
    min_required: parsed.data.min_required,
    published_by: user.id,
  });
  if (error) return { error: error.message };

  await admin.from('audit_log').insert({
    user_id: user.id,
    event: 'admin_publish_version',
    detail_json: {
      version: parsed.data.version,
      min_required: parsed.data.min_required,
    },
  });

  revalidatePath('/versions');
  redirect('/versions');
}

export async function toggleRequired(id: string, newValue: boolean) {
  const { user } = await requireAdmin();
  const admin = createAdminClient();
  const { data, error } = await admin
    .from('app_versions')
    .update({ min_required: newValue })
    .eq('id', id)
    .select('version')
    .single();
  if (error) throw error;

  await admin.from('audit_log').insert({
    user_id: user.id,
    event: 'admin_toggle_min_required',
    detail_json: { version: data.version, min_required: newValue },
  });
  revalidatePath('/versions');
}

export async function deleteVersion(id: string) {
  const { user } = await requireAdmin();
  const admin = createAdminClient();
  const { data: row } = await admin.from('app_versions').select('version').eq('id', id).single();
  const { error } = await admin.from('app_versions').delete().eq('id', id);
  if (error) throw error;
  await admin.from('audit_log').insert({
    user_id: user.id,
    event: 'admin_delete_version',
    detail_json: { version: row?.version },
  });
  revalidatePath('/versions');
}
