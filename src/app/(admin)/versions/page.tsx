import { createAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { VersionsTable } from './VersionsTable';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function VersionsPage() {
  await requireAdmin();
  const admin = createAdminClient();

  const { data: versions, error } = await admin
    .from('app_versions')
    .select('id, version, min_required, release_notes_md, download_url, published_at')
    .order('published_at', { ascending: false });

  if (error) return <p className="text-red-600">Error: {error.message}</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">App Versions</h1>
          <p className="text-sm text-slate-500">{versions?.length || 0} version(s) published</p>
        </div>
        <Link href="/versions/new">
          <Button>+ Publish Version</Button>
        </Link>
      </div>
      <VersionsTable versions={versions || []} />
    </div>
  );
}
