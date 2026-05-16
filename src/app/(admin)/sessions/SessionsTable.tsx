'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { forceLogout } from './actions';

interface Session {
  user_id: string;
  email: string;
  device_label: string | null;
  claimed_at: string;
  last_seen_at: string;
}

export function SessionsTable({ sessions }: { sessions: Session[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleKick(userId: string, email: string) {
    if (!confirm(`Force ${email} to sign out? They'll see "Signed in on another device" message.`)) return;
    startTransition(async () => {
      await forceLogout(userId);
      router.refresh();
    });
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead>Device</TableHead>
          <TableHead>Claimed</TableHead>
          <TableHead>Last seen</TableHead>
          <TableHead className="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sessions.map(s => (
          <TableRow key={s.user_id}>
            <TableCell className="font-medium">{s.email}</TableCell>
            <TableCell>{s.device_label || '—'}</TableCell>
            <TableCell className="text-sm text-slate-600">{new Date(s.claimed_at).toLocaleString()}</TableCell>
            <TableCell className="text-sm text-slate-600">{new Date(s.last_seen_at).toLocaleString()}</TableCell>
            <TableCell className="text-right">
              <Button variant="destructive" size="sm" disabled={pending}
                onClick={() => handleKick(s.user_id, s.email)}>
                Force logout
              </Button>
            </TableCell>
          </TableRow>
        ))}
        {sessions.length === 0 && (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-slate-500 py-8">
              No active sessions
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
