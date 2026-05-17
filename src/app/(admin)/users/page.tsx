import { createAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { UsersTable } from './UsersTable';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function UsersPage() {
  await requireAdmin();
  const admin = createAdminClient();

  const { data: list, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (error) {
    return <p className="text-red-600">Error loading users: {error.message}</p>;
  }

  // Get device claim info per user — run in parallel with listUsers when possible.
  // listUsers must come first since we need the user_ids for the IN filter.
  const userIds = list.users.map(u => u.id);
  const { data: devices } = userIds.length
    ? await admin.from('user_devices').select('user_id, device_label, last_seen_at').in('user_id', userIds)
    : { data: [] };
  const deviceMap = new Map((devices || []).map(d => [d.user_id, d]));

  const rows = list.users.map(u => ({
    id: u.id,
    email: u.email ?? '(no email)',
    created_at: u.created_at,
    is_admin: u.app_metadata?.is_admin === true,
    banned_until: u.banned_until || null,
    device_label: deviceMap.get(u.id)?.device_label || null,
    last_seen_at: deviceMap.get(u.id)?.last_seen_at || null,
  }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Users</h1>
          <p className="text-sm text-slate-500">{rows.length} total</p>
        </div>
        <Link href="/users/new">
          <Button>+ Add User</Button>
        </Link>
      </div>
      <UsersTable users={rows} />
    </div>
  );
}
