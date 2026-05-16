import { createAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { AuditTable } from './AuditTable';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

interface SearchParams {
  user_id?: string;
  event?: string;
  limit?: string;
}

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const admin = createAdminClient();

  const limit = Math.min(Math.max(parseInt(sp.limit || '100', 10), 10), 500);

  let q = admin
    .from('audit_log')
    .select('id, user_id, event, detail_json, ip, created_at')
    .order('id', { ascending: false })
    .limit(limit);

  if (sp.user_id) q = q.eq('user_id', sp.user_id);
  if (sp.event) q = q.eq('event', sp.event);

  const { data: rows, error } = await q;
  if (error) return <p className="text-red-600">Error: {error.message}</p>;

  const userIds = Array.from(new Set((rows || []).map(r => r.user_id).filter(Boolean) as string[]));
  let emailById = new Map<string, string>();
  if (userIds.length) {
    const { data: usersList } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    emailById = new Map((usersList?.users || []).map(u => [u.id, u.email ?? '(no email)']));
  }
  const enriched = (rows || []).map(r => ({
    ...r,
    email: r.user_id ? (emailById.get(r.user_id) ?? r.user_id) : '(system)',
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Audit Log</h1>
      <form className="flex gap-2 items-end mb-6">
        <div>
          <Label htmlFor="user_id">User ID</Label>
          <Input id="user_id" name="user_id" defaultValue={sp.user_id || ''} placeholder="filter by user uuid" className="w-72" />
        </div>
        <div>
          <Label htmlFor="event">Event</Label>
          <Input id="event" name="event" defaultValue={sp.event || ''} placeholder="e.g. device_claim" className="w-48" />
        </div>
        <div>
          <Label htmlFor="limit">Limit</Label>
          <Input id="limit" name="limit" type="number" defaultValue={limit} min={10} max={500} className="w-20" />
        </div>
        <Button type="submit">Filter</Button>
      </form>
      <AuditTable rows={enriched} />
    </div>
  );
}
