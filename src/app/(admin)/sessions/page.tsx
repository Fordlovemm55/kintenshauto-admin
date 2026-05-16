import { createAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { SessionsTable } from './SessionsTable';

export const dynamic = 'force-dynamic';

export default async function SessionsPage() {
  await requireAdmin();
  const admin = createAdminClient();

  const { data: rows, error } = await admin
    .from('user_devices')
    .select('user_id, device_id, device_label, claimed_at, last_seen_at, session_token')
    .order('last_seen_at', { ascending: false });

  if (error) return <p className="text-red-600">Error: {error.message}</p>;

  const userIds = (rows || []).map(r => r.user_id);
  const { data: usersList } = userIds.length
    ? await admin.auth.admin.listUsers({ page: 1, perPage: 1000 })
    : { data: { users: [] } };
  const emailById = new Map((usersList?.users || []).map(u => [u.id, u.email ?? '(no email)']));

  const enriched = (rows || []).map(r => ({
    ...r,
    email: emailById.get(r.user_id) ?? '(unknown)',
  }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Active Sessions</h1>
          <p className="text-sm text-slate-500">{enriched.length} device(s) currently claimed</p>
        </div>
      </div>
      <SessionsTable sessions={enriched} />
    </div>
  );
}
