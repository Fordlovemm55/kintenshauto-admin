'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toggleRequired, deleteVersion } from './actions';

interface Version {
  id: string;
  version: string;
  min_required: boolean;
  release_notes_md: string | null;
  download_url: string | null;
  published_at: string;
}

export function VersionsTable({ versions }: { versions: Version[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleToggle(id: string, current: boolean) {
    if (!current) {
      if (!confirm('Marking as MINIMUM REQUIRED will force all clients on older versions to update immediately. Continue?')) return;
    }
    startTransition(async () => {
      await toggleRequired(id, !current);
      router.refresh();
    });
  }

  function handleDelete(id: string, version: string) {
    if (!confirm(`Delete version ${version}? Removes from registry but does NOT delete installer files on GitHub Releases.`)) return;
    startTransition(async () => {
      await deleteVersion(id);
      router.refresh();
    });
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Version</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Published</TableHead>
          <TableHead>Notes</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {versions.map(v => (
          <TableRow key={v.id}>
            <TableCell className="font-mono font-medium">{v.version}</TableCell>
            <TableCell>
              {v.min_required
                ? <Badge variant="destructive">Force Update</Badge>
                : <Badge variant="outline">Soft Update</Badge>}
            </TableCell>
            <TableCell className="text-sm text-slate-600">{new Date(v.published_at).toLocaleString()}</TableCell>
            <TableCell className="text-sm text-slate-600 max-w-md truncate">
              {v.release_notes_md?.split('\n')[0] || '—'}
            </TableCell>
            <TableCell className="text-right space-x-2">
              <Button variant="outline" size="sm" disabled={pending}
                onClick={() => handleToggle(v.id, v.min_required)}>
                {v.min_required ? 'Make Soft' : 'Make Required'}
              </Button>
              <Button variant="ghost" size="sm" className="text-red-600" disabled={pending}
                onClick={() => handleDelete(v.id, v.version)}>
                Delete
              </Button>
            </TableCell>
          </TableRow>
        ))}
        {versions.length === 0 && (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-slate-500 py-8">
              No versions published yet
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
