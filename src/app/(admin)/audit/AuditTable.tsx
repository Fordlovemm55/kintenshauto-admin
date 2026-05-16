'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface Row {
  id: number;
  user_id: string | null;
  email: string;
  event: string;
  detail_json: unknown;
  ip: string | null;
  created_at: string;
}

const SEVERE_EVENTS = new Set([
  'admin_delete_user', 'admin_suspend_user', 'admin_reset_device',
  'device_takeover', 'login_failure',
]);

export function AuditTable({ rows }: { rows: Row[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-24">ID</TableHead>
          <TableHead className="w-44">Time</TableHead>
          <TableHead className="w-56">Event</TableHead>
          <TableHead className="w-64">User</TableHead>
          <TableHead className="w-32">IP</TableHead>
          <TableHead>Detail</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(r => (
          <TableRow key={r.id}>
            <TableCell className="font-mono text-xs">{r.id}</TableCell>
            <TableCell className="text-xs text-slate-600">
              {new Date(r.created_at).toLocaleString()}
            </TableCell>
            <TableCell>
              <Badge variant={SEVERE_EVENTS.has(r.event) ? 'destructive' : 'outline'}>
                {r.event}
              </Badge>
            </TableCell>
            <TableCell className="text-sm">{r.email}</TableCell>
            <TableCell className="text-xs font-mono">{r.ip || '—'}</TableCell>
            <TableCell className="text-xs font-mono text-slate-600 max-w-md truncate">
              {r.detail_json ? JSON.stringify(r.detail_json) : ''}
            </TableCell>
          </TableRow>
        ))}
        {rows.length === 0 && (
          <TableRow>
            <TableCell colSpan={6} className="text-center text-slate-500 py-8">
              No matching events
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
